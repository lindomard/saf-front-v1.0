import { HttpHeaders } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';


export class WebSocketConnector {

  private stompClient: any;

  constructor(
    private accessToken: string,
    private webSocketEndPoint: string,
    private topic: string,
    private onMessage: Function,
    private callbackError?: Function) {
    const errorCallback = callbackError || this.onError;
    this.connect(errorCallback);



  }

  private connect(errorCallback: Function) {
    let complementoEndPoint = "?access_token=" + this.accessToken;
    this.stompClient = new Client({
      webSocketFactory: () => new SockJS(this.webSocketEndPoint + complementoEndPoint),
      onConnect: () => {
        this.stompClient.subscribe(this.topic, event => {
          this.onMessage(event);
        });
      },
      onStompError: (frame) => {
        errorCallback.call(this, frame);
      }
    });
    this.stompClient.activate();
  };



  public stop() {
    if (this.stompClient !== null) {
      this.stompClient.deactivate();
    }
  }
  private readonly httpOptions = new HttpHeaders({
    'Content-Type': 'application/x-www-form-urlencoded'
    // ,'Authorization': environment.basic,
  });

  private httpOptionsAuthorization(accessToken: string) {
    return new HttpHeaders({
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    });
  }

  private onError(error: any) {
    //        console.log("Error while connect: " + error);
    setTimeout(() => {
      //            console.log("Trying to connect again...");
      this.connect(this.onError);
      this.stop();
    }, 3000);
  }
}