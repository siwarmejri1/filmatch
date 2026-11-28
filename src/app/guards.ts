// l route guards ly y7miw l routes mta3na
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './services/auth.service';

// Guard  yautorisi l page ken l user mteena connecté w active sinon yredirigih lel login
export const authGuard: CanActivateFn = async () => {
const auth = inject(AuthService);
const router = inject(Router);
const profile = await auth.currentProfile();
return profile?.active ? true : router.createUrlTree(['/login']);
};

// Guard admin yautorisi l page ken l user mteena admin  sinon yredirigih lel catalogue 
export const adminGuard: CanActivateFn = async () => {
const auth = inject(AuthService);
const router = inject(Router);
const profile = await auth.currentProfile();
return profile?.role === 'admin' ? true :
router.createUrlTree(['/movies']);
};