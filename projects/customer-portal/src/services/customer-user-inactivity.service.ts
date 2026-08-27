import {ApplicationRef, Inject, Injectable, NgZone} from '@angular/core';
import {NgbModal, NgbModalRef} from '@ng-bootstrap/ng-bootstrap';
import {BaseInactivityService} from "../../../common/src/lib/utils/base-inactivity.service";
import {CustomerAuthenticationService} from "./customer-authentication.service";
import {CustomerPreFilledLoginModal} from "../app/modal/login/prefilled/customer-pre-filled-login-modal.component";
import {BaseRoutingService, ROUTING_SERVICE_TOKEN} from "../../../common/src/lib/utils/base-routing.service";
import {CustomerCurrentDataService} from "./customer-current-data.service";

@Injectable()
export class CustomerUserInactivityService extends BaseInactivityService {

  constructor(protected authService: CustomerAuthenticationService,
              protected currentDataService: CustomerCurrentDataService,
              protected modalService: NgbModal,
              @Inject(ROUTING_SERVICE_TOKEN) protected routingService: BaseRoutingService,
              protected ngZone: NgZone,
              protected ref: ApplicationRef) {
    super(modalService, routingService, ngZone, ref);
  }

  get inactivityTime() {
    return this.currentDataService.inactivityTime;
  }

  set inactivityTime(time: number) {
    this.currentDataService.inactivityTime = time;
  }

  private _loginModal: NgbModalRef;

  get loginModal(): NgbModalRef {
    return this._loginModal;
  }

  set loginModal(modal: NgbModalRef) {
    this._loginModal = modal;
  }

  protected pathCheckCondition(): boolean {
    return !window.location.pathname.includes(this.routingService.loginPagePath);
  }

  protected createLoginModal() {
    this.loginModal = this.modalService.open(CustomerPreFilledLoginModal, {
      backdrop: 'static',
      keyboard: false,
      size: 'lg',
      windowClass: 'not-blurred'
    });
    this.loginModal.componentInstance.email = this.currentDataService.currentCustomer;
    this.loginModal.result.then(() => this.loginModal = null, () => this.loginModal = null);
  }

  protected logout() {
    this.authService.logout();
  }


}
