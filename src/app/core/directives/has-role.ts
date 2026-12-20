import { Directive, effect, inject, input, TemplateRef, ViewContainerRef } from '@angular/core';
import { Auth } from '../services/auth';

@Directive({
  selector: '[hasRole]',
  standalone: true,
})
export class HasRole {
  roles = input.required<string[]>({ alias: 'hasRole' });
  private auth = inject(Auth);
  private tpl = inject(TemplateRef<any>);
  private vcr = inject(ViewContainerRef);
  private hasView = false;
  constructor() {
    effect(() => {
      const user = this.auth.currentUser();
      const allowed = this.roles();
      const shouldShow = !!user && allowed.includes(user.role);
      if (shouldShow && !this.hasView) {
        this.vcr.createEmbeddedView(this.tpl);
        this.hasView = true;
      } else if (!shouldShow && this.hasView) {
        this.vcr.clear();
        this.hasView = false;
      }
    });
  }
}
