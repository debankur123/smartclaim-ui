import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModal } from '../../../shared/components/common-modal/common-modal';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-claim-select-modal',
  imports: [CommonModal,CommonModule,FormsModule],
  templateUrl: './claim-select-modal.html',
  styleUrl: './claim-select-modal.css',
})
export class ClaimSelectModal {
  @Input() claims : any[] = [];
  @Output() close = new EventEmitter<void>();
  @Output() showHistory = new EventEmitter<any>();

  searchTerm: string = '';
  selectedClaimId:any = null;

  get FilteredClaims():any[] {
    const term = this.searchTerm.trim().toLowerCase();
    if(!term){
      return this.claims;
    }
    return this.claims.filter(c => 
      [
        c.claimNumber,
        c.policyNumber,
        c.status,
        c.customerName,
        c.policyHolderName,
        c.createdByEmail,
        c.agentEmail,
      ].some(field => String(field ?? '').toLowerCase().includes(term))
    );
  }

  get SelectedClaim(): any {
    return this.claims.find((c:any) => c.id === this.selectedClaimId);
  }

  OnShowHistory(claim:any) {
    if(this.selectedClaimId){
      this.showHistory.emit(this.SelectedClaim); 
    }
  }

}
