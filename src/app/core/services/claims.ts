import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class Claims {
  private httpClient = inject(HttpClient);

  private apiUrl = environment.apiURL;

  GetClaims(): Observable<any[]> {
    return this.httpClient.get<any[]>(this.apiUrl + '/Claim/GetClaims',{withCredentials: true});
  }

  GenerateClaim(claim: any): Observable<any> {
    return this.httpClient.post<any>(this.apiUrl + '/Claim/GenerateClaim', claim);
  }

  CreateClaimWithDocument(formData: FormData): Observable<any> {
    return this.httpClient.post<any>(this.apiUrl + '/Claim/CreateWithDocs', formData, {
      withCredentials: true,
    });
  }
  FetchDashboardData(): Observable<any> {
    return this.httpClient.get<any>(this.apiUrl + '/Claim/GetClaimsDashboardData');
  }
  GetClaimDetailsById(id: Number): Observable<any> {
    return this.httpClient.get<any>(this.apiUrl + '/Claim/GetClaimDetailsById?id=' + id,{withCredentials: true});
  }
  UpdateStatus(id: number, status: string): Observable<any> {
    return this.httpClient.post<any>(
      `${this.apiUrl}/Claim/UpdateClaimStatus?id=${id}&status=${status}`,
      {},
    );
  }
  GetReportData(): Observable<any> {
    return this.httpClient.get<any>(this.apiUrl + '/Claim/GetClaimsReportsData');
  }

  GetAllPolicies() {
    return this.httpClient.get<any[]>(this.apiUrl + '/Policy/GetAllPolicies');
  }

  ValidateFNOL(policyNumber: string, lossDate: string, amount: number) {
    return this.httpClient.get<{ isValid: boolean; message: string }>(
      `${this.apiUrl}/Policy/ValidateFNOL?policyNumber=${policyNumber}&lossDate=${lossDate}&amount=${amount}`,
    );
  }

  GetRejectedClaims() {
    return this.httpClient.get<any[]>(`${this.apiUrl}/Claim/GetRejectedClaims`, {
      withCredentials: true,
    });
  }

  ReOpenClaims(formData: FormData): Observable<any> {
    return this.httpClient.post<any>(`${this.apiUrl}/Claim/ReopenClaim`, formData, {
      withCredentials: true,
    });
  }

  GetClaimWorkflowHistory(claimId: number): Observable<any[]> {
    return this.httpClient.get<any[]>(`${this.apiUrl}/Claim/GetClaimWorkflowHistory?claimId=${claimId}`, {
      withCredentials: true,
    });
  }
}
