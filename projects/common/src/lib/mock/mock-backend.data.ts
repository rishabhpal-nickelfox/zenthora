/**
 * Demo dataset served by MockBackendInterceptor when config.json has
 * `"mockBackend": true`. It exists so the portals can be deployed and explored
 * without the EPS backend; none of it is used when the flag is off.
 */

const DAY = 24 * 60 * 60 * 1000;

export function daysAgo(days: number, hour = 10): string {
  const d = new Date(Date.now() - days * DAY);
  d.setHours(hour, (days * 7) % 60, 0, 0);
  return d.toISOString();
}

export const ALL_UI_KEYS = [
  'SYSTEM_MANAGE_USERS',
  'SYSTEM_MANAGE_ROLES',
  'SYSTEM_MANAGE_PLATFORMS',
  'SYSTEM_MANAGE_COMPANIES',
  'SYSTEM_MANAGE_API_TOKENS',
  'SYSTEM_VIEW_SALES',
  'SYSTEM_USER_AUDIT',
  'SYSTEM_MANAGE_BRANDING',
  'SYSTEM_SENDGRID_AUDIT',
  'SYSTEM_API_AUDIT',
  'SYSTEM_VAULT_ERRORS',
  'SYSTEM_VIEW_EMAILS',
  'SYSTEM_WEBHOOK_ERRORS',
  'SYSTEM_SUPPRESS_WEBHOOK_EVENTS',
  'COMPANY_MANAGE_USERS',
  'COMPANY_MANAGE_ROLES',
  'COMPANY_PAYMENT_FORMS',
  'COMPANY_SETTINGS',
  'COMPANY_VIEW_SALES',
  'COMPANY_USER_AUDIT',
  'COMPANY_VAULT_ERRORS',
  'COMPANY_VIEW_EMAILS',
  'COMPANY_VIEW_TRANSACTIONS'
];

export const COMPANY_UI_KEYS = ALL_UI_KEYS.filter(key => key.startsWith('COMPANY_'));

function titleCase(uiKey: string): string {
  return uiKey.toLowerCase().split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

export function permissionsFor(uiKeys: string[]) {
  return uiKeys.map(uiKey => ({name: titleCase(uiKey), uiKey, protected: false}));
}

export const SYSTEM_ENTITY = {
  id: 1,
  legalName: 'Zenthora LLC',
  displayName: 'Zenthora',
  vaultCompanyId: 1001,
  logoUrl: null,
  customerPortalEnabled: true,
  epsCheckout: true
};

export const COMPANY_ENTITY = {
  id: 2,
  legalName: 'Acme Corporation',
  displayName: 'Acme',
  vaultCompanyId: 2002,
  logoUrl: null,
  customerPortalEnabled: true,
  epsCheckout: true
};

/** Roles offered on the role-select screen after a demo login. */
export const DEMO_ROLES = [
  {id: 1, roleId: 1, name: 'System Administrator', admin: true, pending: false, entity: SYSTEM_ENTITY},
  {id: 2, roleId: 2, name: 'Company Administrator', admin: true, pending: false, entity: COMPANY_ENTITY}
];

export function isSystemRole(roleId: number): boolean {
  return Number(roleId) === 1;
}

export function uiKeysForRole(roleId: number): string[] {
  return isSystemRole(roleId) ? ALL_UI_KEYS : COMPANY_UI_KEYS;
}

export function currentUser(email: string) {
  return {
    id: '1',
    email,
    username: email,
    firstName: 'Demo',
    middleName: null,
    lastName: 'User',
    disabled: false,
    mustChangePassword: false,
    showEula: false,
    emvKey: null,
    contactInfo: {
      mainPhone: '4155550142',
      workPhone: '4155550143',
      mobile: '4155550144',
      fax: null,
      ccEmail: null
    },
    roles: DEMO_ROLES
  };
}

export const DEMO_USERS = [
  {
    id: '1', email: 'demo@zenthora.com', firstName: 'Demo', lastName: 'User',
    disabled: false, mustChangePassword: false, roles: DEMO_ROLES,
    contactInfo: {mainPhone: '4155550142'}
  },
  {
    id: '2', email: 'ava.mitchell@acme.com', firstName: 'Ava', lastName: 'Mitchell',
    disabled: false, mustChangePassword: false, roles: [DEMO_ROLES[1]],
    contactInfo: {mainPhone: '4155550188'}
  },
  {
    id: '3', email: 'liam.torres@acme.com', firstName: 'Liam', lastName: 'Torres',
    disabled: false, mustChangePassword: false, roles: [DEMO_ROLES[1]],
    contactInfo: {mainPhone: '4155550171'}
  },
  {
    id: '4', email: 'noor.hassan@acme.com', firstName: 'Noor', lastName: 'Hassan',
    disabled: true, mustChangePassword: false, roles: [DEMO_ROLES[1]],
    contactInfo: {mainPhone: '4155550119'}
  }
];

export const DEMO_ROLE_ROWS = [
  {id: 1, roleId: 1, name: 'System Administrator', admin: true, pending: false, entity: SYSTEM_ENTITY, permissions: permissionsFor(ALL_UI_KEYS)},
  {id: 2, roleId: 2, name: 'Company Administrator', admin: true, pending: false, entity: COMPANY_ENTITY, permissions: permissionsFor(COMPANY_UI_KEYS)},
  {id: 3, roleId: 3, name: 'Accounts Receivable', admin: false, pending: false, entity: COMPANY_ENTITY, permissions: permissionsFor(['COMPANY_VIEW_SALES', 'COMPANY_VIEW_TRANSACTIONS', 'COMPANY_VIEW_EMAILS'])},
  {id: 4, roleId: 4, name: 'Read Only', admin: false, pending: false, entity: COMPANY_ENTITY, permissions: permissionsFor(['COMPANY_VIEW_SALES'])}
];

export const DEMO_PLATFORMS = [
  {id: 1, name: 'QuickBooks Online', externalId: 'QBO', trusted: true, epsCheckout: true, disabled: false, companies: 12, webhookAuthType: 'HMAC_SHA_256'},
  {id: 2, name: 'NetSuite', externalId: 'NS', trusted: true, epsCheckout: false, disabled: false, companies: 4, webhookAuthType: 'OAUTH_1_0'},
  {id: 3, name: 'Sage Intacct', externalId: 'SAGE', trusted: false, epsCheckout: false, disabled: true, companies: 1, webhookAuthType: null}
];

export const DEMO_ENTITIES = [
  {
    id: 2, externalId: 'ACME-001', platformId: 1, platformName: 'QuickBooks Online',
    legalName: 'Acme Corporation', displayName: 'Acme', disabled: false,
    activeUsers: '3', activeTokens: '2', globalPaymentsEnabled: true,
    admins: [{email: 'demo@zenthora.com'}],
    contactInfo: {email: 'billing@acme.com', phone: '4155550100', website: 'https://acme.example.com'},
    address: {street: '500 Market Street', city: 'San Francisco', state: 'CA', zip: '94105', country: 'US'},
    vault: {companyId: 2002, userId: 44, authKey: 'demo-auth-key'},
    mailingMethod: 'SENDGRID', emailSale: true, emailReceipt: true, tokenLimit: 500
  },
  {
    id: 3, externalId: 'GLOBEX-002', platformId: 1, platformName: 'QuickBooks Online',
    legalName: 'Globex Industries', displayName: 'Globex', disabled: false,
    activeUsers: '8', activeTokens: '5', globalPaymentsEnabled: false,
    admins: [{email: 'ops@globex.com'}],
    contactInfo: {email: 'ar@globex.com', phone: '2125550177', website: 'https://globex.example.com'},
    address: {street: '1 Globex Plaza', city: 'New York', state: 'NY', zip: '10001', country: 'US'},
    vault: {companyId: 3003, userId: 45, authKey: 'demo-auth-key'},
    mailingMethod: 'SENDGRID', emailSale: true, emailReceipt: false, tokenLimit: 250
  },
  {
    id: 4, externalId: 'INITECH-003', platformId: 2, platformName: 'NetSuite',
    legalName: 'Initech LLC', displayName: 'Initech', disabled: true,
    activeUsers: '2', activeTokens: '0', globalPaymentsEnabled: false,
    admins: [{email: 'admin@initech.com'}],
    contactInfo: {email: 'finance@initech.com', phone: '5125550133', website: null},
    address: {street: '4120 Freidrich Lane', city: 'Austin', state: 'TX', zip: '78744', country: 'US'},
    vault: {companyId: 4004, userId: 46, authKey: 'demo-auth-key'},
    mailingMethod: 'PRIVATE_SMTP', emailSale: false, emailReceipt: false, tokenLimit: 100
  }
];

function emailStatuses(address: string, status: string, days: number) {
  return [
    {emailAddress: address, emailAddressType: 'TO', status, description: null, statusDatetimeUtc: daysAgo(days)},
    {emailAddress: 'ar@acme.com', emailAddressType: 'CC', status: 'DELIVERED', description: null, statusDatetimeUtc: daysAgo(days)}
  ];
}

export const DEMO_SALES = [
  {id: 9001, platformId: '1', companyId: '2', vaultCompanyId: '2002', tokenName: 'Acme Corporation', docType: 'INVOICE', docId: 'INV-1041', docNumber: '1041', version: '3', docDate: daysAgo(2), emailedOn: daysAgo(2), paymentStatus: 'PAID', paymentStatusDate: daysAgo(1), archived: false, errorDescription: null, emailStatuses: emailStatuses('jordan.reyes@example.com', 'CLICKED', 2)},
  {id: 9002, platformId: '1', companyId: '2', vaultCompanyId: '2002', tokenName: 'Acme Corporation', docType: 'INVOICE', docId: 'INV-1042', docNumber: '1042', version: '1', docDate: daysAgo(4), emailedOn: daysAgo(4), paymentStatus: 'UNPAID', paymentStatusDate: null, archived: false, errorDescription: null, emailStatuses: emailStatuses('priya.nair@example.com', 'DELIVERED', 4)},
  {id: 9003, platformId: '1', companyId: '2', vaultCompanyId: '2002', tokenName: 'Acme Corporation', docType: 'SALES_ORDER', docId: 'SO-2210', docNumber: '2210', version: '2', docDate: daysAgo(6), emailedOn: daysAgo(6), paymentStatus: 'PARTIALLY_PAID', paymentStatusDate: daysAgo(5), archived: false, errorDescription: null, emailStatuses: emailStatuses('sam.oduya@example.com', 'DELIVERED', 6)},
  {id: 9004, platformId: '1', companyId: '3', vaultCompanyId: '3003', tokenName: 'Globex Industries', docType: 'DEPOSIT', docId: 'DEP-0088', docNumber: '0088', version: '1', docDate: daysAgo(9), emailedOn: daysAgo(9), paymentStatus: 'PAID', paymentStatusDate: daysAgo(8), archived: false, errorDescription: null, emailStatuses: emailStatuses('kai.lindqvist@example.com', 'DELIVERED', 9)},
  {id: 9005, platformId: '1', companyId: '3', vaultCompanyId: '3003', tokenName: 'Globex Industries', docType: 'INVOICE', docId: 'INV-1043', docNumber: '1043', version: '1', docDate: daysAgo(12), emailedOn: daysAgo(12), paymentStatus: 'CANCELLED', paymentStatusDate: daysAgo(11), archived: true, errorDescription: null, emailStatuses: emailStatuses('rosa.klein@example.com', 'BOUNCE', 12)},
  {id: 9006, platformId: '2', companyId: '4', vaultCompanyId: '4004', tokenName: 'Initech LLC', docType: 'PAYMENT_FORM', docId: 'PF-0005', docNumber: '0005', version: '1', docDate: daysAgo(15), emailedOn: null, paymentStatus: 'UNPAID', paymentStatusDate: null, archived: false, errorDescription: 'Recipient mailbox unavailable', emailStatuses: emailStatuses('tomas.silva@example.com', 'SENDING_FAILURE', 15)}
];

export const DEMO_TRANSACTIONS = [
  {id: 7001, sales: [{saleId: 9001, docNumber: '1041', saleVersion: '3'}], docType: 'INVOICE', last4: '4242', source: 'EPS', paymentMethod: 'CREDIT_CARD', cardType: 'VISA', accountType: null, transactionTimestamp: daysAgo(1), amount: 1250, surchargeAmount: 37.5, totalAmount: 1287.5, currency: 'USD', status: 'APPROVED', authCode: 'A41X92', success: true},
  {id: 7002, sales: [{saleId: 9003, docNumber: '2210', saleVersion: '2'}], docType: 'SALES_ORDER', last4: '1881', source: 'EPS', paymentMethod: 'ACH', cardType: null, accountType: 'BUSINESS_CHECKING', transactionTimestamp: daysAgo(5), amount: 3400, surchargeAmount: 0, totalAmount: 3400, currency: 'USD', status: 'APPROVED', authCode: 'A88K21', success: true},
  {id: 7003, sales: [{saleId: 9004, docNumber: '0088', saleVersion: '1'}], docType: 'DEPOSIT', last4: '0005', source: 'MERCHANT', paymentMethod: 'CHECK', cardType: null, accountType: null, transactionTimestamp: daysAgo(8), amount: 900, surchargeAmount: 0, totalAmount: 900, currency: 'USD', status: 'APPROVED', authCode: null, success: true},
  {id: 7004, sales: [{saleId: 9002, docNumber: '1042', saleVersion: '1'}], docType: 'INVOICE', last4: '5100', source: 'EPS', paymentMethod: 'CREDIT_CARD', cardType: 'MASTERCARD', accountType: null, transactionTimestamp: daysAgo(3), amount: 640, surchargeAmount: 19.2, totalAmount: 659.2, currency: 'USD', status: 'DECLINED', authCode: null, success: false}
];

export const DEMO_EMAILS = [
  {id: 'e-1', platformId: '1', companyId: '2', vaultCompanyId: '2002', tokenName: 'Acme Corporation', subject: 'Invoice 1041 from Acme Corporation', type: 'SALE', emailedOn: daysAgo(2), errorDescription: null, statuses: emailStatuses('jordan.reyes@example.com', 'CLICKED', 2)},
  {id: 'e-2', platformId: '1', companyId: '2', vaultCompanyId: '2002', tokenName: 'Acme Corporation', subject: 'Receipt for payment on invoice 1041', type: 'RECEIPT', emailedOn: daysAgo(1), errorDescription: null, statuses: emailStatuses('jordan.reyes@example.com', 'DELIVERED', 1)},
  {id: 'e-3', platformId: '1', companyId: '3', vaultCompanyId: '3003', tokenName: 'Globex Industries', subject: 'Invoice 1043 from Globex Industries', type: 'SALE', emailedOn: daysAgo(12), errorDescription: 'Mailbox does not exist', statuses: emailStatuses('rosa.klein@example.com', 'BOUNCE', 12)}
];

export const DEMO_API_TOKENS = [
  {id: '1', name: 'QuickBooks sync', companyId: '2', lastUse: daysAgo(1), revoked: null, refreshToken: null},
  {id: '2', name: 'Nightly reconciliation', companyId: '2', lastUse: daysAgo(4), revoked: null, refreshToken: null},
  {id: '3', name: 'Retired integration', companyId: '3', lastUse: daysAgo(210), revoked: daysAgo(35), refreshToken: null}
];

export const DEMO_AUDIT = [
  {id: 1, timestamp: daysAgo(0), ip: '203.0.113.24', login: 'demo@zenthora.com', entityId: '1', entityLegalName: 'Zenthora LLC', action: 'LOGIN_SUCCESS', actionData: null, details: null},
  {id: 2, timestamp: daysAgo(1), ip: '198.51.100.9', login: 'ava.mitchell@acme.com', entityId: '2', entityLegalName: 'Acme Corporation', action: 'COMPANY_UPDATED', actionData: JSON.stringify({section: 'Mailing options'}), details: null},
  {id: 3, timestamp: daysAgo(3), ip: '198.51.100.14', login: 'liam.torres@acme.com', entityId: '2', entityLegalName: 'Acme Corporation', action: 'CREATE_USER', actionData: JSON.stringify({email: 'noor.hassan@acme.com'}), details: null}
];

export const DEMO_API_AUDIT = [
  {date: daysAgo(0), ip: '203.0.113.24', tokenName: 'QuickBooks sync', platformName: 'QuickBooks Online', entityId: '2', legalName: 'Acme Corporation', action: 'CREATE_SALE', success: true, resultMessage: 'Created', details: JSON.stringify({docNumber: '1041', amount: 1250})},
  {date: daysAgo(1), ip: '203.0.113.24', tokenName: 'QuickBooks sync', platformName: 'QuickBooks Online', entityId: '2', legalName: 'Acme Corporation', action: 'GET_SALE', success: true, resultMessage: 'OK', details: JSON.stringify({docNumber: '1041'})},
  {date: daysAgo(2), ip: '203.0.113.77', tokenName: 'Nightly reconciliation', platformName: 'QuickBooks Online', entityId: '3', legalName: 'Globex Industries', action: 'CREATE_SALE', success: false, resultMessage: 'Validation failed: missing customer email', details: JSON.stringify({docNumber: '1043'})}
];

export const DEMO_SENDGRID_AUDIT = [
  {id: 1, email: 'jordan.reyes@example.com', event: 'delivered', subject: 'Invoice 1041 from Acme Corporation', companyName: 'Acme Corporation', timestamp: daysAgo(2), createdOn: daysAgo(2), reason: null},
  {id: 2, email: 'rosa.klein@example.com', event: 'bounce', subject: 'Invoice 1043 from Globex Industries', companyName: 'Globex Industries', timestamp: daysAgo(12), createdOn: daysAgo(12), reason: 'Mailbox does not exist'}
];

export const DEMO_PAYMENT_FORMS = [
  {id: 1, name: 'Donation form', paymentFormCode: 'donations', paymentFormTemplate: null, disabled: false},
  {id: 2, name: 'Event registration', paymentFormCode: 'events-2026', paymentFormTemplate: null, disabled: true}
];

export const DEMO_PAYMENT_FORMS_COMPANY_ID = 'acme';

export const DEMO_CREDIT_CARDS = [
  {id: 1, cardType: 'VISA', last4: '4242', expirationDate: '12/29', holderName: 'Jordan Reyes', default: true},
  {id: 2, cardType: 'MASTERCARD', last4: '5100', expirationDate: '04/28', holderName: 'Priya Nair', default: false}
];

export const DEMO_GENERAL_SETTINGS = {
  legalName: 'Acme Corporation',
  displayName: 'Acme',
  logo: null,
  email: 'billing@acme.com',
  phone: '4155550100',
  website: 'https://acme.example.com',
  address: {street: '500 Market Street', city: 'San Francisco', state: 'CA', zip: '94105', country: 'US'}
};

export const DEMO_MAILING_SETTINGS = {
  isEmailReceiptEditable: true,
  emailPaymentNotification: true,
  paymentNotificationEmail: 'ar@acme.com',
  paymentFormSubmissionNotification: false,
  paymentFormSubmissionNotificationEmail: null,
  emailSale: true,
  emailReceipt: true,
  emailSaleHeaderEnabled: true,
  mailingMethod: 'SENDGRID',
  privateSmtp: {from: null, server: null, securityMode: null, port: null, user: null, password: null}
};

const CC_AUTH_MESSAGE = 'I authorize {{CompanyName}} to charge my credit card for {{Amount}}.';
const ACH_AUTH_MESSAGE = 'I authorize {{CompanyName}} to debit my bank account for {{Amount}}.';

export const DEMO_PAYMENT_SETTINGS = {
  allowCustomersManageTheirPaymentMethodsCreatedByMerchant: true,
  invoicePartialPaymentsAllowed: true,
  salesOrderPartialPaymentsAllowed: false,
  depositPartialPaymentsAllowed: false,
  allowedPaymentMethods: ['CREDIT_CARD', 'ACH'],
  ccAuthorizationMessageTemplate: CC_AUTH_MESSAGE,
  defaultCcAuthorizationMessageTemplate: CC_AUTH_MESSAGE,
  ccSurchargesAuthorizationMessageTemplate: CC_AUTH_MESSAGE,
  defaultCcSurchargesAuthorizationMessageTemplate: CC_AUTH_MESSAGE,
  achAuthorizationMessageTemplate: ACH_AUTH_MESSAGE,
  defaultAchAuthorizationMessageTemplate: ACH_AUTH_MESSAGE,
  creditCardPaymentAmountLimit: 25000,
  surchargesFeature: {enabled: true, percent: 3, isSurchargesAvailable: true},
  dictionaries: {
    allowedPaymentMethodsOnVault: ['CREDIT_CARD', 'ACH'],
    authorizationMessagePlaceholders: [
      {key: 'PAYER_FIRST_NAME', description: 'Payer first name', scope: ['CC_AUTHORIZATION_MESSAGE', 'CC_SURCHARGES_AUTHORIZATION_MESSAGE', 'ACH_AUTHORIZATION_MESSAGE']},
      {key: 'PAYER_LAST_NAME', description: 'Payer last name', scope: ['CC_AUTHORIZATION_MESSAGE', 'CC_SURCHARGES_AUTHORIZATION_MESSAGE', 'ACH_AUTHORIZATION_MESSAGE']},
      {key: 'PAYMENT_AMOUNT', description: 'Payment amount', scope: ['CC_AUTHORIZATION_MESSAGE', 'CC_SURCHARGES_AUTHORIZATION_MESSAGE', 'ACH_AUTHORIZATION_MESSAGE']},
      {key: 'SURCHARGE_AMOUNT', description: 'Surcharge amount', scope: ['CC_SURCHARGES_AUTHORIZATION_MESSAGE']},
      {key: 'TOTAL_INCLUDING_SURCHARGE', description: 'Total including surcharge', scope: ['CC_SURCHARGES_AUTHORIZATION_MESSAGE']},
      {key: 'NAME_ON_CARD', description: 'Name on card', scope: ['CC_AUTHORIZATION_MESSAGE', 'CC_SURCHARGES_AUTHORIZATION_MESSAGE']},
      {key: 'LAST_4', description: 'Last 4 digits', scope: ['CC_AUTHORIZATION_MESSAGE', 'CC_SURCHARGES_AUTHORIZATION_MESSAGE', 'ACH_AUTHORIZATION_MESSAGE']},
      {key: 'NAME_ON_ACCOUNT', description: 'Name on account', scope: ['ACH_AUTHORIZATION_MESSAGE']},
      {key: 'ROUTING_NUMBER', description: 'Routing number', scope: ['ACH_AUTHORIZATION_MESSAGE']}
    ]
  }
};

export const DEMO_VAULT_FEATURES = {
  emailPaymentFeatureSubscriptionActive: true,
  customerPortalFeatureEnabled: true,
  surchargesFeatureEnabled: true,
  paymentFormsFeatureEnabled: true,
  vaultAllowedPaymentMethods: ['CREDIT_CARD', 'ACH'],
  allowedPaymentMethods: ['CREDIT_CARD', 'ACH'],
  lastUpdatedTimestamp: daysAgo(0)
};

export const DEMO_TERM_TEXT =
  'This deployment runs against a built-in demo dataset. No live agreement applies.';
