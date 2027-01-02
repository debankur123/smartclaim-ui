import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { Claims } from '../../../core/services/claims';
import { ColDef, themeQuartz } from 'ag-grid-community';
import { AgGridModule } from 'ag-grid-angular';
import { CommonModule } from '@angular/common';
import { CommonModal } from '../../../shared/components/common-modal/common-modal';

@Component({
  selector: 'app-claim-history-modal',
  imports: [AgGridModule,CommonModule,CommonModal],
  templateUrl: './claim-history-modal.html',
  styleUrl: './claim-history-modal.css',
})
export class ClaimHistoryModal {
  @Input() claim: any;
  @Output() close = new EventEmitter<void>();

  private claimService = inject(Claims);
  history : any[] = [];
  loading = true;
  errorMessage = '';
  viewMode : 'timeline' | 'table' = 'timeline';
  theme = themeQuartz;
   defaultColDef = {
    sortable: true,
    filter: true,
    resizable: true,
  };
  columnDefs: ColDef[] = [
    { field: 'action', headerName: 'Action', width: 140 },
    { field: 'fromScale', headerName: 'From', width: 130 },
    { field: 'toScale', headerName: 'To', width: 130 },
    { field: 'byUserName', headerName: 'Action By', width: 190 },
    {
      field: 'createdAt',
      headerName: 'Date Time',
      width: 180,
      valueFormatter: (p: any) =>
        p.value ? new Date(p.value).toLocaleString('en-IN') : '-',
    },
    {
      field: 'remarks',
      headerName: 'Remarks',
      flex: 1,
      minWidth: 240,
      wrapText: true,
      autoHeight: true,
    },
  ];

  ngOnInit(): void {
    this.LoadHistory();
  }

  LoadHistory(){
    this.claimService.GetClaimWorkflowHistory(this.claim.id).subscribe({
      next: (history: any) => {
        const list = Array.isArray(history) ? history : (history?.history ?? history?.History ?? []);
        this.history = list.map((x:any)=> ({
          action: x.action ?? x.actionName ?? x.Action ?? '-',
          fromScale: x.fromScale ?? x.FromScale ?? '-',
          toScale: x.toScale ?? x.ToScale ?? '-',
          byUserName: x.byUserName ?? x.ByUserName ?? '-',
          createdAt: x.createdAt ?? x.CreatedAt ?? '-',
          remarks: x.remarks ?? x.Remarks ?? '',
        }));
        this.loading = false;
      },
      error: (error: any) => {
        console.error(error);
        this.errorMessage = error?.error?.message || error?.error?.Message || 'Unable to load claim history.';
        this.loading = false;
      },
    });
  }

}
