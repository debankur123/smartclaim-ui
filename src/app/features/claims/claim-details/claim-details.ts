import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Claims } from '../../../core/services/claims';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // ADD THIS
import { ApprovalAction, WorkFlowItem } from '../../../interface/WorkFlowItem';
import { Approval } from '../../../core/services/approval';
import { Auth } from '../../../core/services/auth';

@Component({
  selector: 'app-claim-details',
  imports: [CommonModule, FormsModule],
  templateUrl: './claim-details.html',
  styleUrl: './claim-details.css',
})
export class ClaimDetails implements OnInit {
  claim: any = null;
  id!: number;
  isLoading = true;
  workflow = signal<WorkFlowItem[]>([]);
  remarks = '';
  loading = signal(false);
  message = signal('');
  workflowHistory : any[] = [];

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private claimsService = inject(Claims);
  private approvalService = inject(Approval);
  public auth = inject(Auth);

  ngOnInit(): void {
    this.isLoading = true;
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.fetchClaimDetails();
    //this.LoadWorkFlowHistory(this.id);
  }

  private fetchClaimDetails() {
    this.claimsService.GetClaimDetailsById(this.id).subscribe({
      next: (claim) => {
        this.claim = claim;
        this.isLoading = false;
      },
      error: (error) => {
        console.error(error);
        this.isLoading = false;
      },
    });
    this.approvalService.GetWorkFlowData(this.id).subscribe({
      next: (workflowData: any) => this.workflow.set(workflowData),
      error: () => this.workflow.set([]),
    });
  }

  // Keep this ONLY for Settle - not for Approve/Reject
  UpdateClaimStatus(newStatus: string) {
    // Only allow Settle here. Approve/Reject must go via approval API
    if (newStatus !== 'Settled') return;
    this.claimsService.UpdateStatus(this.id, newStatus).subscribe({
      next: () => {
        this.claim.status = newStatus;
      },
      error: (error) => console.error(error),
    });
  }

  GoBack() {
    this.router.navigate(['/claims']);
  }

  get CanAct(): boolean {
    if (!this.claim || !this.auth.currentUser()) return false;
    const user = this.auth.currentUser();
    const userScale = user.scale || user.ScaleCode || user.Scale;
    const claimScale = this.claim.currentScale || this.claim.CurrentScale || 'Scale-I';
    // Example: User Scale-II, Claim Scale-II -> true. User Scale-III, Claim Scale-II -> false
    return (
      claimScale === userScale && this.claim.status !== 'Approved' && this.claim.status !== 'Rejected'
    );
  }

  private CallApprovalApi(action: 'approve' | 'forward' | 'reject') {
    this.loading.set(true);
    const obj: ApprovalAction = { claimid: this.claim.id, remarks: this.remarks };
    const actionTaken =
      action === 'approve'
        ? this.approvalService.ApproveClaim(obj)
        : action === 'reject'
          ? this.approvalService.RejectClaim(obj)
          : this.approvalService.ForwardClaim(obj);
    actionTaken.subscribe({
      next: (response: any) => {
        this.message.set(response.message || 'Done');
        this.remarks = '';
        this.fetchClaimDetails();
        this.loading.set(false);
      },
      error: (error) => {
        this.message.set(error.error?.message || error.error || 'Action failed');
        this.loading.set(false);
      },
    });
  }

  OnApprove() {
    if (!this.remarks.trim() && !confirm('Approve without remarks?')) return;
    this.CallApprovalApi('approve');
  }
  OnForward() {
    if (!this.remarks.trim()) {
      alert('Remarks required for Forward');
      return;
    }
    this.CallApprovalApi('forward');
  }
  OnReject() {
    if (!this.remarks.trim()) {
      alert('Reject reason is mandatory');
      return;
    }
    if (!confirm('Are you sure you want to Reject?')) return;
    this.CallApprovalApi('reject');
  }

  LoadWorkFlowHistory(claimId:number) {
    if(!claimId) return;
    this.claimsService.GetClaimWorkflowHistory(claimId).subscribe({
      next: (res:any[]) => {
        this.workflowHistory = res[0]?.history ?? [];
      },
      error: (error) => {
        console.error(error);
      }
    });
  }
}
