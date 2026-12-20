import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';
import { catchError, map, of } from 'rxjs';

export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const expected = route.data['roles'] as string;
  if (auth.currentUser()) return true;
  return auth.me().pipe(
    map ((user:any) =>{
      if(expected.includes(user.Role)){
        auth.currentUser.set(user); 
        return true;
      }
      router.navigate(['/claims']);
      return false;
    }),
    catchError(() => { router.navigate(['/login']); return of(false); })
  )
};
