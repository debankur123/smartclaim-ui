export interface WorkFlowItem {
  id: number;
  claimId: number;
  fromScale: string;
  toScale: string;
  action: string;
  byUserName: string;
  remarks: string;
  createdOn: Date;
}

export interface ApprovalAction {
  claimid: number;
  remarks: string;
}
