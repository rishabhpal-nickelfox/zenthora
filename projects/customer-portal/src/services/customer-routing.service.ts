import {EventEmitter, Inject, Injectable, Output} from '@angular/core';
import {Router} from '@angular/router';
import * as hermes from '../../../common/src/assets/hermes/hermes.min.js';
import {HermesEnum} from "../../../common/src/lib/enums/utils/hermes.enum";
import {BaseRoutingService} from "../../../common/src/lib/utils/base-routing.service";
import {ObjectHelper} from "../../../common/src/lib/helpers/object.helper";
import {CustomerPortalPagePath} from "../app/portal-page/customer-portal-page-path";
import {
  BaseSettingsProvider,
  SETTINGS_PROVIDER_TOKEN
} from "../../../common/src/lib/utils/base-settings-provider.service";
import {BasePageMenuService, MENU_SERVICE_TOKEN} from "../../../common/src/lib/utils/base-page-menu.service";

@Injectable()
export class CustomerRoutingService extends BaseRoutingService {

  @Output() refreshAfterNavigate: EventEmitter<any> = new EventEmitter();

  constructor(protected router: Router, @Inject(SETTINGS_PROVIDER_TOKEN) protected settingsProvider: BaseSettingsProvider, @Inject(MENU_SERVICE_TOKEN) protected pageMenuService: BasePageMenuService) {
    super(router, settingsProvider);
  }

  get homePagePath() {
    return '/';
  }

  get loginPagePath() {
    return this.path(CustomerPortalPagePath.LOGIN);
  }

  get homePath() {
    return this.path("");
  }

  navigateAfterAuth() {
    this.pageMenuService.reInit();
    this.navigateFirstUrl();
  }

  navigateFirstUrl() {
    const url = this.pageMenuService.getFirstUrl(this.pageMenuService.menu, this.homePath);
    this.router.navigate([url]);
    this.refreshAfterNavigate.emit(url);
  }

  navigateAfterUpdatingCurrentRole() {
    this.pageMenuService.reInit();
    const hasCurrentMenuNode = ObjectHelper.isDefined(this.pageMenuService.findMenuItem('/', this.pageMenuService.menu));
    if (!hasCurrentMenuNode) {
      this.navigateFirstUrl();
    }
  }

  navigateLoginPageAndBroadcast() {
    hermes.send(HermesEnum.CUSTOMER_LOGOUT, true, true);
    this.navigateLoginPage();
  }

  navigateLoginPage() {
    this.router.navigate([this.loginPagePath]);
  }

  get invoicePagePath() {
    return this.path(CustomerPortalPagePath.INVOICES);
  }


  get salesOrderPagePath() {
    return this.path(CustomerPortalPagePath.SALES_ORDERS);
  }


  get depositSalesPath() {
    return this.path(CustomerPortalPagePath.DEPOSITS);
  }

  get personalInfoPath() {
    return this.path(CustomerPortalPagePath.PERSONAL_INFO);
  }


  navigateCustomerPortalUnavailablePath() {
    this.router.navigate([this.path(CustomerPortalPagePath.UNAVAILABLE)]);
  }

  navigateToPersonalInfoPage() {
    this.router.navigate([this.personalInfoPath]);
  }
}
