import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApprovalAction, WorkFlowItem } from '../../interface/WorkFlowItem';


@Injectable({
  providedIn: 'root',
})
export class Approval {
  private url = environment.apiURL + '/Approval';
  private httpClient = inject(HttpClient);

  GetWorkFlowData(claimId : number) : Observable<WorkFlowItem[]> {
    return this.httpClient.get<WorkFlowItem[]>(this.url + '/GetClaimWorkflowHistory?claimId=' + claimId,{withCredentials: true});
  }

  //Approve,reject and forward
  ApproveClaim(actionObject: ApprovalAction) {
    return this.httpClient.post<any>(this.url + '/ApproveClaim', actionObject, { withCredentials: true });
  }

  RejectClaim(actionObject: ApprovalAction) {
    return this.httpClient.post<any>(this.url + '/RejectClaim', actionObject, { withCredentials: true });
  }

  ForwardClaim(actionObject: ApprovalAction) {
    return this.httpClient.post<any>(this.url + '/ForwardClaim', actionObject, { withCredentials: true });
  }

}
