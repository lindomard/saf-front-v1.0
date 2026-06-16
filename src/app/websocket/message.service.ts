import { Injectable } from '@angular/core';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

@Injectable()
export class MessageService {

  private subject: WebSocketSubject<any>;
  private stompClient: any;

  constructor() {
    
  }

  public connect(pToken: String, pUrl: any) {

    //pUrl = 'ws://localhost:4151/socketImportarDados';
        
    let complementoEndPoint = "?access_token="+pToken;
    
    const ws = new SockJS(pUrl + complementoEndPoint);
    this.stompClient = new Client({
      webSocketFactory: () => ws,
    });
    this.stompClient.activate();

    
    
    this.subject = webSocket({
      
      url: pUrl + complementoEndPoint,
      openObserver: {
        next: () => {
        }
      },
      closeObserver: {
        next: () => {
        }
      }

    });

    this.subject.subscribe(
      msg => console.log('message received: ' + msg),
      err => console.log(err),
      () => console.log('complete')
    );
  }

  public send(msg: string) {
    this.subject.next(msg);
  }

  public disconnect() {
    this.subject.complete();
  }
}