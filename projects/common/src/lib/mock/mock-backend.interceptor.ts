import {Inject, Injectable} from '@angular/core';
import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpResponse
} from '@angular/common/http';
import {Observable, of, throwError} from 'rxjs';
import {delay} from 'rxjs/operators';
import {BaseSettingsProvider, SETTINGS_PROVIDER_TOKEN} from '../utils/base-settings-provider.service';
import {
  currentUser,
  DEMO_API_AUDIT,
  DEMO_API_TOKENS,
  DEMO_AUDIT,
  DEMO_CREDIT_CARDS,
  DEMO_EMAILS,
  DEMO_ENTITIES,
  DEMO_GENERAL_SETTINGS,
  DEMO_MAILING_SETTINGS,
  DEMO_PAYMENT_FORMS,
  DEMO_PAYMENT_FORMS_COMPANY_ID,
  DEMO_PAYMENT_SETTINGS,
  DEMO_PLATFORMS,
  DEMO_ROLE_ROWS,
  DEMO_ROLES,
  DEMO_SALES,
  DEMO_SENDGRID_AUDIT,
  DEMO_TERM_TEXT,
  DEMO_TRANSACTIONS,
  DEMO_USERS,
  DEMO_VAULT_FEATURES,
  isSystemRole,
  permissionsFor,
  uiKeysForRole
} from './mock-backend.data';

const SELECTED_ROLE_KEY = 'MOCK_SELECTED_ROLE_ID';
const LOGGED_IN_EMAIL_KEY = 'MOCK_LOGGED_IN_EMAIL';

type Handler = (ctx: MockContext) => any;

interface MockContext {
  path: string;
  method: string;
  body: any;
  match: RegExpMatchArray;
  request: HttpRequest<any>;
}

/**
 * Answers every call to `settingsProvider.apiUrl` from a local demo dataset, so the
 * portals can be deployed and signed into without the EPS backend running.
 *
 * Enabled only by `"mockBackend": true` in assets/config.json. With the flag off the
 * interceptor passes every request straight through, so production builds are unaffected.
 */
@Injectable()
export class MockBackendInterceptor implements HttpInterceptor {

  constructor(@Inject(SETTINGS_PROVIDER_TOKEN) private settingsProvider: BaseSettingsProvider) {
  }

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const apiUrl = this.settingsProvider.apiUrl;
    if (!this.settingsProvider.isMockBackendEnabled() || !apiUrl || !request.url.startsWith(apiUrl)) {
      return next.handle(request);
    }

    const path = request.url.substring(apiUrl.length).split('?')[0].replace(/^\/+|\/+$/g, '');
    const body = parseBody(request.body);

    for (const [method, pattern, handler] of ROUTES) {
      if (method !== request.method) {
        continue;
      }
      const match = path.match(pattern);
      if (match) {
        return respond(handler({path, method: request.method, body, match, request}));
      }
    }

    return respond(fallback(request, path));
  }
}

function respond(result: any): Observable<HttpEvent<any>> {
  if (result instanceof HttpErrorResponse) {
    return throwError(() => result).pipe(delay(150)) as Observable<HttpEvent<any>>;
  }
  return of(new HttpResponse({status: 200, body: result ?? {}})).pipe(delay(150));
}

function parseBody(body: any): any {
  if (typeof body !== 'string') {
    return body ?? {};
  }
  try {
    return JSON.parse(body);
  } catch {
    return {};
  }
}

function unauthorized(message: string): HttpErrorResponse {
  return new HttpErrorResponse({
    status: 401,
    statusText: 'Unauthorized',
    error: {message, errorCode: 'AUTHENTICATION_ERROR'}
  });
}

/** Spring Data `Page` envelope, honouring the page/size params the tables send. */
function page(rows: any[], request: HttpRequest<any>) {
  const size = Number(request.params.get('size')) || 20;
  const number = Number(request.params.get('page')) || 0;
  const from = number * size;
  return {
    content: rows.slice(from, from + size),
    totalElements: rows.length,
    totalPages: Math.max(1, Math.ceil(rows.length / size)),
    size,
    number,
    first: number === 0,
    last: from + size >= rows.length,
    numberOfElements: Math.min(size, Math.max(0, rows.length - from))
  };
}

function selectedRoleId(): number {
  return Number(localStorage.getItem(SELECTED_ROLE_KEY)) || DEMO_ROLES[0].id;
}

function loggedInEmail(): string {
  return localStorage.getItem(LOGGED_IN_EMAIL_KEY) || 'demo@zenthora.com';
}

function currentEntity() {
  return DEMO_ROLES.find(role => role.id === selectedRoleId())?.entity ?? DEMO_ROLES[0].entity;
}

function companySettings() {
  return {
    ...DEMO_ENTITIES[0],
    ...DEMO_GENERAL_SETTINGS,
    ...DEMO_MAILING_SETTINGS,
    ...DEMO_PAYMENT_SETTINGS,
    features: DEMO_VAULT_FEATURES
  };
}

/**
 * Ordered route table. The first entry whose method and path pattern match wins,
 * so specific paths must come before the generic collection patterns.
 */
const ROUTES: [string, RegExp, Handler][] = [
  // --- authentication -------------------------------------------------------
  ['GET', /^csrf-init$/, () => ({token: 'mock-csrf-token'})],
  ['GET', /^status$/, () => ({status: 'UP'})],
  ['POST', /^(auth|customer)\/login$/, ctx => {
    const username = (ctx.body?.username ?? ctx.body?.email ?? '').trim();
    if (!username || !ctx.body?.password) {
      return unauthorized('Enter a username and password to sign in to the demo.');
    }
    localStorage.setItem(LOGGED_IN_EMAIL_KEY, username);
    localStorage.removeItem(SELECTED_ROLE_KEY);
    return {mustChangePassword: false, showEula: false};
  }],
  ['POST', /^(auth|customer)\/selectRole$/, ctx => {
    localStorage.setItem(SELECTED_ROLE_KEY, String(ctx.body?.roleId ?? DEMO_ROLES[0].id));
    return {};
  }],
  ['POST', /^(auth|customer)\/refresh$/, () => ({})],
  ['POST', /^(auth|customer)\/new-password$/, () => ({})],
  ['POST', /^(auth|customer)\/logout$/, () => {
    localStorage.removeItem(SELECTED_ROLE_KEY);
    localStorage.removeItem(LOGGED_IN_EMAIL_KEY);
    return {};
  }],

  // --- current user ---------------------------------------------------------
  ['GET', /^users\/current\/roles\/current\/permissions$/, () => permissionsFor(uiKeysForRole(selectedRoleId()))],
  ['GET', /^users\/current\/roles$/, () => DEMO_ROLES],
  ['GET', /^users\/current$/, () => currentUser(loggedInEmail())],
  ['PUT', /^users\/current$/, () => ({})],
  ['POST', /^users\/current\/change-password$/, () => ({})],
  ['GET', /^roles\/current\/admin$/, () => true],

  // --- current entity -------------------------------------------------------
  ['GET', /^entities\/current\/type$/, () => (isSystemRole(selectedRoleId())
    ? {id: 1, name: 'System'}
    : {id: 2, name: 'Company'})],
  ['GET', /^entities\/current\/roles$/, () => DEMO_ROLE_ROWS.filter(role => role.entity.id === currentEntity().id)],
  ['GET', /^entities\/current\/general$/, () => DEMO_GENERAL_SETTINGS],
  ['GET', /^entities\/current\/mailing-method$/, () => DEMO_MAILING_SETTINGS],
  ['GET', /^entities\/current\/payment$/, () => DEMO_PAYMENT_SETTINGS],
  ['GET', /^entities\/current\/customer-portal$/, () => ({
    legalName: DEMO_GENERAL_SETTINGS.legalName, logo: null, favicon: null, theme: null
  })],
  // Templates are rendered by @eps/common; nulls make it fall back to its own defaults.
  ['GET', /^entities\/current\/template(\/default)?$/, () => ({
    displayName: DEMO_GENERAL_SETTINGS.displayName,
    address: DEMO_GENERAL_SETTINGS.address,
    email: DEMO_GENERAL_SETTINGS.email,
    phone: DEMO_GENERAL_SETTINGS.phone,
    website: DEMO_GENERAL_SETTINGS.website,
    logo: null,
    emailPaymentTemplate: null,
    defaultEmailPaymentTemplate: null,
    receiptTemplate: null,
    defaultReceiptTemplate: null,
    customFieldsEnabled: true,
    advancedFieldsEnabled: false
  })],
  ['GET', /^entities\/current$/, () => companySettings()],
  ['GET', /^entities\/\d+\/roles$/, () => DEMO_ROLE_ROWS],
  ['GET', /^entities\/\d+\/permissions$/, () => permissionsFor(uiKeysForRole(selectedRoleId()))],
  ['GET', /^entities\/\d+$/, ctx => {
    const id = Number(ctx.path.split('/')[1]);
    return {...(DEMO_ENTITIES.find(e => e.id === id) ?? DEMO_ENTITIES[0]), features: DEMO_VAULT_FEATURES};
  }],
  ['GET', /^entities$/, ctx => page(DEMO_ENTITIES, ctx.request)],

  // --- users and roles ------------------------------------------------------
  ['GET', /^users\/candidates$/, ctx => page(DEMO_USERS, ctx.request)],
  ['GET', /^users\/[^/]+\/roles$/, () => DEMO_ROLE_ROWS],
  ['GET', /^users\/[^/]+$/, ctx => {
    const id = ctx.path.split('/')[1];
    return DEMO_USERS.find(u => u.id === id) ?? DEMO_USERS[0];
  }],
  ['GET', /^users$/, ctx => page(DEMO_USERS, ctx.request)],
  ['GET', /^roles$/, ctx => page(DEMO_ROLE_ROWS, ctx.request)],
  ['GET', /^roles\/[^/]+$/, ctx => {
    const id = Number(ctx.path.split('/')[1]);
    return DEMO_ROLE_ROWS.find(r => r.id === id) ?? DEMO_ROLE_ROWS[0];
  }],

  // --- tables ---------------------------------------------------------------
  ['GET', /^platforms\/\d+$/, ctx => {
    const id = Number(ctx.path.split('/')[1]);
    return DEMO_PLATFORMS.find(p => p.id === id) ?? DEMO_PLATFORMS[0];
  }],
  ['GET', /^platforms$/, ctx => page(DEMO_PLATFORMS, ctx.request)],
  ['GET', /^sales\/\d+$/, ctx => {
    const id = Number(ctx.path.split('/')[1]);
    return DEMO_SALES.find(s => s.id === id) ?? DEMO_SALES[0];
  }],
  ['GET', /^sales$/, ctx => page(DEMO_SALES, ctx.request)],
  ['GET', /^transactions$/, ctx => page(DEMO_TRANSACTIONS, ctx.request)],
  ['GET', /^email\/view$/, ctx => page(DEMO_EMAILS, ctx.request)],
  ['GET', /^api-tokens$/, ctx => page(DEMO_API_TOKENS, ctx.request)],
  ['GET', /^api-audit$/, ctx => page(DEMO_API_AUDIT, ctx.request)],
  ['GET', /^audit$/, ctx => page(DEMO_AUDIT, ctx.request)],
  ['GET', /^sendgrid\/audit$/, ctx => page(DEMO_SENDGRID_AUDIT, ctx.request)],
  // The payment-forms table reads the company id and public URL off the page envelope.
  ['GET', /^payment-forms$/, ctx => ({
    ...page(DEMO_PAYMENT_FORMS, ctx.request),
    paymentFormsCompanyId: DEMO_PAYMENT_FORMS_COMPANY_ID,
    paymentFormsUrl: window.location.origin
  })],
  ['GET', /^vaulterrors$/, ctx => page([], ctx.request)],
  ['GET', /^webhook-error$/, ctx => page([], ctx.request)],

  // --- misc read-only endpoints --------------------------------------------
  ['GET', /^term$/, () => ({termBase64: btoa(DEMO_TERM_TEXT)})],
  ['GET', /^branding(\/.*)?$/, () => ({logoUrl: null, faviconUrl: null, theme: null})],
  ['GET', /^sendgrid\/settings$/, () => ({apiKey: null, fromEmail: 'no-reply@acme.com', configured: true})],
  ['GET', /^vault\/features$/, () => DEMO_VAULT_FEATURES],
  ['GET', /^vault(\/.*)?$/, () => DEMO_VAULT_FEATURES],
  ['GET', /credit-cards$/, () => DEMO_CREDIT_CARDS],
  ['GET', /configured$/, () => true],
  ['GET', /dictionaries$/, () => ({})],
  ['GET', /export$/, () => ({})]
];

/**
 * Anything the table above does not name. Reads get an empty page or object,
 * writes are acknowledged — enough for the UI to stay on its feet.
 */
function fallback(request: HttpRequest<any>, path: string): any {
  if (request.method !== 'GET') {
    return {};
  }
  const looksLikeCollection = !/\/[0-9]+$/.test(path) && request.params.has('page');
  return looksLikeCollection ? page([], request) : {};
}
