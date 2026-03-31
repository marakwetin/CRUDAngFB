import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, firstValueFrom } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import {
  GithubAuthProvider,
  GoogleAuthProvider,
  OAuthProvider,
  User,
  UserCredential,
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  getAdditionalUserInfo,
  onAuthStateChanged,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile
} from 'firebase/auth';
import { push, ref, serverTimestamp, update } from 'firebase/database';

import { firebaseAuth, firebaseRtdb } from '../firebase/firebase.config';
import { getFirebaseMessage } from '../utils/firebase-error.util';

type SocialProvider = 'Google' | 'GitHub' | 'Apple';

export interface AuthResult {
  user: User;
  syncWarning?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly userSubject = new BehaviorSubject<User | null>(firebaseAuth.currentUser);
  private readonly authReadySubject = new BehaviorSubject<boolean>(firebaseAuth.currentUser !== null);
  readonly user$: Observable<User | null> = this.userSubject.asObservable();
  readonly authReady$: Observable<boolean> = this.authReadySubject.asObservable();

  constructor() {
    onAuthStateChanged(firebaseAuth, user => {
      this.userSubject.next(user);
      this.authReadySubject.next(true);
    });
  }

  get currentUser(): User | null {
    return this.userSubject.value;
  }

  async waitForAuthReady(): Promise<User | null> {
    await firstValueFrom(
      this.authReady$.pipe(
        filter(Boolean),
        map(() => true)
      )
    );

    return this.currentUser;
  }

  async register(fullName: string, email: string, password: string): Promise<AuthResult> {
    const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    await updateProfile(credential.user, { displayName: fullName });
    const syncWarning = await this.tryWriteUserRecord(credential, {
      eventType: 'register',
      provider: 'password',
      rememberMe: false,
      fullName
    });

    return {
      user: credential.user,
      syncWarning
    };
  }

  async login(email: string, password: string, rememberMe: boolean): Promise<AuthResult> {
    await setPersistence(
      firebaseAuth,
      rememberMe ? browserLocalPersistence : browserSessionPersistence
    );

    const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
    const syncWarning = await this.tryWriteUserRecord(credential, {
      eventType: 'login',
      provider: 'password',
      rememberMe
    });

    return {
      user: credential.user,
      syncWarning
    };
  }

  async loginWithProvider(providerName: SocialProvider): Promise<AuthResult> {
    const provider = this.getProvider(providerName);
    const credential = await signInWithPopup(firebaseAuth, provider);
    const syncWarning = await this.tryWriteUserRecord(credential, {
      eventType: 'social-login',
      provider: providerName.toLowerCase(),
      rememberMe: true,
      fullName: credential.user.displayName ?? ''
    });

    return {
      user: credential.user,
      syncWarning
    };
  }

  async resetPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(firebaseAuth, email);
  }

  async logout(): Promise<void> {
    await signOut(firebaseAuth);
  }

  private async tryWriteUserRecord(
    credential: UserCredential,
    options: {
      eventType: 'register' | 'login' | 'social-login';
      provider: string;
      rememberMe: boolean;
      fullName?: string;
    }
  ): Promise<string | undefined> {
    try {
      await this.writeUserRecord(credential, options);
      return undefined;
    } catch (error) {
      console.warn('Firebase auth metadata sync failed:', error);
      return getFirebaseMessage(error);
    }
  }

  private async writeUserRecord(
    credential: UserCredential,
    options: {
      eventType: 'register' | 'login' | 'social-login';
      provider: string;
      rememberMe: boolean;
      fullName?: string;
    }
  ): Promise<void> {
    const { user } = credential;
    const additionalUserInfo = getAdditionalUserInfo(credential);
    const isNewUser = options.eventType === 'register' || additionalUserInfo?.isNewUser === true;

    const updates: Record<string, unknown> = {
      [`users/${user.uid}/profile/uid`]: user.uid,
      [`users/${user.uid}/profile/fullName`]: options.fullName ?? user.displayName ?? '',
      [`users/${user.uid}/profile/email`]: user.email ?? '',
      [`users/${user.uid}/profile/provider`]: options.provider,
      [`users/${user.uid}/profile/updatedAt`]: serverTimestamp(),
      [`users/${user.uid}/auth/lastLoginAt`]: serverTimestamp(),
      [`users/${user.uid}/auth/lastLoginProvider`]: options.provider,
      [`users/${user.uid}/auth/emailVerified`]: user.emailVerified,
      [`users/${user.uid}/auth/rememberMe`]: options.rememberMe
    };

    if (isNewUser) {
      updates[`users/${user.uid}/profile/createdAt`] = serverTimestamp();
    }

    await update(ref(firebaseRtdb), updates);

    await push(ref(firebaseRtdb, `authEvents/${user.uid}`), {
      type: options.eventType,
      provider: options.provider,
      email: user.email ?? '',
      at: serverTimestamp()
    });
  }

  private getProvider(providerName: SocialProvider): GoogleAuthProvider | GithubAuthProvider | OAuthProvider {
    switch (providerName) {
      case 'Google':
        return new GoogleAuthProvider();
      case 'GitHub':
        return new GithubAuthProvider();
      case 'Apple':
        return new OAuthProvider('apple.com');
    }
  }
}
