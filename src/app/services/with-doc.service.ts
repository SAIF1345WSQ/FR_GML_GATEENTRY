import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AnimationStyleMetadata } from '@angular/animations';
import { environment } from '../../environments/environment'; 
@Injectable({
  providedIn: 'root'
})
export class WithDocService {
   private readonly apiUrl= `${environment.apiUrl}/GateIn`;
  //private readonly apiUrl = 'https://localhost:7073/api/GateIn';
  //private readonly apiUrl = 'http://163.128.209.114:8086/api/GateIn';

  constructor(private http: HttpClient) { }

  GetSupplier(docType: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/GetSupplier?transactionType=${docType}`);
  }

  GetDocNum(cardCode: any, docType: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/GetPODoc?cardCode=${cardCode}&docType=${docType}`);
  }
  GetItemsByDocNum(DocEntry: any, docType: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/GetItems?DocEntry=${DocEntry}&docType=${docType}`);
  }
  GetItemsByChallanDocNum(DocEntry: any, docType: string): Observable<any> {
    if (docType == 'PURCHASE' || docType == 'SALES') {
      return this.GetItemsByDocNum(DocEntry, docType);
    }
    else {
      return this.http.get<any>(`${this.apiUrl}/GetItemsByChallanDocNum?DocEntry=${DocEntry}&docType=${docType}`);
    }
  }
  SaveGateIn(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/SaveGateIn`, data);
  }

  UpdateGateIn(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/UpdateGateEntry`, data);
  }

  ViewGateIn(Type: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/ViewGateIn?Type=${Type}`);
  }

  GetRecord(DocEntry: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/GetRecord?DocEntry=${DocEntry}`);
  }

  GetChllanFromRGP(docType: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/GetChallan?transactionType=${docType}`);
  }
  GetMANo(Type:any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/GetMANo?Type=${Type}`);
  }

}
