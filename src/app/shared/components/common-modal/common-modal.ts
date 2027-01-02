import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Host, HostListener, Input, Output } from '@angular/core';

@Component({
  selector: 'app-common-modal',
  imports: [CommonModule],
  templateUrl: './common-modal.html',
  styleUrl: './common-modal.css',
})
export class CommonModal {
  @Input() title: string = '';
  @Input() subtitle : string = '';
  @Input() size: 'md' | 'lg' | 'xl' = 'lg';
  @Input() zIndex = 1050;
  @Input() closeOnBackdrop = true;
  @Input() closeOnEscape = false;
  @Output() closed = new EventEmitter<void>();

  OnBackDropClick() {
    if (this.closeOnBackdrop) {
      this.closed.emit();
    }
  }

  @HostListener('document:keydown.escape')
  OnEscapeKey() {
    if (this.closeOnEscape) {
      this.closed.emit();
    }
  }
}
