import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AnimationStyleMetadata } from '@angular/animations';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root'
})
export class LoginService {

  private readonly apiUrl= `${environment.apiUrl}/Login`;
  //private readonly apiUrl = 'https://localhost:7073/api/Login';
  //private readonly apiUrl = 'http://163.128.209.114:8086/api/Login';

  constructor(private http: HttpClient) { }

 Login(UserId: any,Password:any): Observable<any> {
       return this.http.get<any>(`${this.apiUrl}/Login?UserId=${UserId}&Password=${Password}`);
  }

}
