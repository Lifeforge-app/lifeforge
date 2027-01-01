export type EndpointRoot_OutputOK = "Get ready to forge your life!";
export type EndpointLocalesListLanguages_OutputOK = {
  name: string;
  alternative?: string[];
  icon: string;
  displayName: string;
}[];
export type EndpointLocalesListUnsupportedModules_OutputOK = string[];
export type EndpointUserExists_OutputOK = boolean;
export type EndpointUserSettingsDeleteAvatar_OutputNO_CONTENT = void;
export type EndpointUserSettingsUpdatePassword_OutputNO_CONTENT = void;
export type EndpointUserSettingsUpdateProfile_OutputNO_CONTENT = void;
export type EndpointUserSettingsTestSmtp_OutputNO_CONTENT = void;
export type EndpointUserSettingsUpdateSmtp_OutputNO_CONTENT = void;
export type EndpointUserPersonalizationDeleteBgImage_OutputNO_CONTENT = void;
export type EndpointUserPersonalizationUpdatePersonalization_OutputNO_CONTENT = void;
export type EndpointFontsCustomRemove_OutputNO_CONTENT = void;
export type EndpointFontsPinsList_OutputOK = string[];
export type EndpointFontsPinsToggle_OutputNO_CONTENT = void;
export type EndpointApiKeysEntriesGet_OutputOK = string | null;
export type EndpointApiKeysEntriesList_OutputOK = {
  id: string;
  keyId: string;
  name: string;
  icon: string;
  key: string;
  exposable: boolean;
  created: string;
  updated: string;
}[];
export type EndpointApiKeysEntriesCheckKeys_OutputOK = boolean;
export type EndpointApiKeysEntriesRemove_OutputNO_CONTENT = void;
export type EndpointAuthOauthVerify_OutputOK =
  | {
      accessToken: string;
    }
  | {
      state: "2fa_required";
      tid: string;
    };
export type EndpointAuthOauthProvidersListEnabled_OutputOK = {
  provider: string;
  icon: string;
  name: string;
}[];
export type EndpointAuthOauthProvidersListOptions_OutputOK = {
  id: string | null;
  provider: string;
  configured: boolean;
  enabled: boolean;
  icon: string;
  name: string;
  updated: string | null;
}[];
export type EndpointAuthOauthProvidersUpsert_OutputNO_CONTENT = void;
export type EndpointAuthOauthProvidersToggle_OutputNO_CONTENT = void;
export type EndpointAuthOauthProvidersRemove_OutputNO_CONTENT = void;
export type EndpointAuthPasskeyCredentialsList_OutputOK = {
  id: string;
  name: string;
  deviceType: string;
  backedUp: boolean;
  lastUsedAt: string | null;
  created: string;
}[];
export type EndpointAuthPasskeyCredentialsRename_OutputNO_CONTENT = void;
export type EndpointAuthPasskeyCredentialsRemove_OutputNO_CONTENT = void;
export type EndpointAuthPasskeyLoginAvailable_OutputOK = boolean;
export type EndpointAuthPasswordResetRequest_OutputNO_CONTENT = void;
export type EndpointAuthPasswordResetReset_OutputNO_CONTENT = void;
export type EndpointAuthSessionLogin_OutputOK =
  | {
      accessToken: string;
    }
  | {
      state: "2fa_required";
      tid: string;
    };
export type EndpointAuthSessionLogout_OutputOK = boolean;
export type EndpointAuthStepUpVerify_InputBody =
  | {
      purpose: "module" | "config";
      moduleId?: string;
      method: "password";
      password: string;
    }
  | {
      purpose: "module" | "config";
      moduleId?: string;
      method: "totp";
      otp: string;
    }
  | {
      purpose: "module" | "config";
      moduleId?: string;
      method: "passkey";
      flowId: string;
      response: {
        id: string;
        rawId: string;
        type: "public-key";
        authenticatorAttachment?: string;
        clientExtensionResults: unknown;
        response: {
          clientDataJSON: string;
          authenticatorData: string;
          signature: string;
          userHandle?: string;
        };
      };
    };
export type EndpointAuthStepUpVerify_OutputNO_CONTENT = void;
export type EndpointAuthTwoFactorEnable_OutputNO_CONTENT = void;
export type EndpointAuthTwoFactorDisable_OutputNO_CONTENT = void;
export type EndpointLocationsSearch_OutputOK = {
  name: string;
  formattedAddress: string;
  location: {
    latitude: number;
    longitude: number;
  };
}[];
export type EndpointModuleManagerCheckModuleAvailability_OutputOK = boolean;
export type EndpointModuleManagerList_OutputOK = {
  name: string;
  id: string;
  namespace: string;
  displayName: string;
  version: string;
  description: string;
  author: string;
  icon: string;
  category: string;
}[];
export type EndpointModuleManagerWidgets_OutputOK = {
  id: string;
  icon: string;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
  moduleName: string;
  componentName: string;
}[];
export type EndpointModuleManagerToggleModuleLock_OutputNO_CONTENT = void;
export type EndpointModuleManagerCategoriesAiTranslate_OutputOK = {
  [k: string]: string;
} | null;
export type EndpointAiImageGenerationGenerateImage_OutputOK = string;
export type EndpointPing_OutputOK = string;

export interface Contract {
  "": EndpointRoot;
  locales: {
    listLanguages: EndpointLocalesListLanguages;
    getLocale: EndpointLocalesGetLocale;
    listUnsupportedModules: EndpointLocalesListUnsupportedModules;
  };
  user: {
    exists: EndpointUserExists;
    auth: {
      createFirstUser: EndpointUserAuthCreateFirstUser;
    };
    me: EndpointUserMe;
    settings: {
      deleteAvatar: EndpointUserSettingsDeleteAvatar;
      updateAvatar: EndpointUserSettingsUpdateAvatar;
      updatePassword: EndpointUserSettingsUpdatePassword;
      updateProfile: EndpointUserSettingsUpdateProfile;
      getSmtp: EndpointUserSettingsGetSmtp;
      testSmtp: EndpointUserSettingsTestSmtp;
      updateSmtp: EndpointUserSettingsUpdateSmtp;
    };
    personalization: {
      deleteBgImage: EndpointUserPersonalizationDeleteBgImage;
      loginTheme: EndpointUserPersonalizationLoginTheme;
      updateBgImage: EndpointUserPersonalizationUpdateBgImage;
      updatePersonalization: EndpointUserPersonalizationUpdatePersonalization;
    };
  };
  fonts: {
    google: {
      get: EndpointFontsGoogleGet;
      getForLogin: EndpointFontsGoogleGetForLogin;
      list: EndpointFontsGoogleList;
    };
    custom: {
      get: EndpointFontsCustomGet;
      getForLogin: EndpointFontsCustomGetForLogin;
      list: EndpointFontsCustomList;
      remove: EndpointFontsCustomRemove;
      upload: EndpointFontsCustomUpload;
    };
    pins: {
      list: EndpointFontsPinsList;
      toggle: EndpointFontsPinsToggle;
    };
  };
  apiKeys: {
    entries: {
      get: EndpointApiKeysEntriesGet;
      list: EndpointApiKeysEntriesList;
      checkKeys: EndpointApiKeysEntriesCheckKeys;
      create: EndpointApiKeysEntriesCreate;
      update: EndpointApiKeysEntriesUpdate;
      remove: EndpointApiKeysEntriesRemove;
    };
  };
  auth: {
    oauth: {
      authorize: EndpointAuthOauthAuthorize;
      verify: EndpointAuthOauthVerify;
      providers: {
        listEnabled: EndpointAuthOauthProvidersListEnabled;
        listOptions: EndpointAuthOauthProvidersListOptions;
        upsert: EndpointAuthOauthProvidersUpsert;
        toggle: EndpointAuthOauthProvidersToggle;
        remove: EndpointAuthOauthProvidersRemove;
      };
    };
    passkey: {
      credentials: {
        list: EndpointAuthPasskeyCredentialsList;
        rename: EndpointAuthPasskeyCredentialsRename;
        remove: EndpointAuthPasskeyCredentialsRemove;
      };
      login: {
        available: EndpointAuthPasskeyLoginAvailable;
        options: EndpointAuthPasskeyLoginOptions;
        verify: EndpointAuthPasskeyLoginVerify;
      };
      register: {
        options: EndpointAuthPasskeyRegisterOptions;
        verify: EndpointAuthPasskeyRegisterVerify;
      };
    };
    passwordReset: {
      request: EndpointAuthPasswordResetRequest;
      reset: EndpointAuthPasswordResetReset;
    };
    session: {
      login: EndpointAuthSessionLogin;
      logout: EndpointAuthSessionLogout;
      refresh: EndpointAuthSessionRefresh;
    };
    stepUp: {
      verify: EndpointAuthStepUpVerify;
    };
    twoFactor: {
      generate: EndpointAuthTwoFactorGenerate;
      enable: EndpointAuthTwoFactorEnable;
      disable: EndpointAuthTwoFactorDisable;
      verify: EndpointAuthTwoFactorVerify;
    };
  };
  pixabay: {
    searchImages: EndpointPixabaySearchImages;
  };
  locations: {
    search: EndpointLocationsSearch;
  };
  moduleManager: {
    checkModuleAvailability: EndpointModuleManagerCheckModuleAvailability;
    list: EndpointModuleManagerList;
    manifest: EndpointModuleManagerManifest;
    widgets: EndpointModuleManagerWidgets;
    toggleModuleLock: EndpointModuleManagerToggleModuleLock;
    categories: {
      aiTranslate: EndpointModuleManagerCategoriesAiTranslate;
      list: EndpointModuleManagerCategoriesList;
      update: EndpointModuleManagerCategoriesUpdate;
    };
  };
  ai: {
    imageGeneration: {
      generateImage: EndpointAiImageGenerationGenerateImage;
    };
  };
  files: {
    get: EndpointFilesGet;
  };
  ping: EndpointPing;
  status: EndpointStatus;
}
export interface EndpointRoot {
  method: "get";
  input: {};
  output: {
    OK: EndpointRoot_OutputOK;
  };
  media: null;
}
export interface EndpointLocalesListLanguages {
  method: "get";
  input: {};
  output: {
    OK: EndpointLocalesListLanguages_OutputOK;
  };
  media: null;
}
export interface EndpointLocalesGetLocale {
  method: "get";
  input: {
    query?: EndpointLocalesGetLocale_InputQuery;
  };
  output: {
    OK: EndpointLocalesGetLocale_OutputOK;
  };
  media: null;
}
export interface EndpointLocalesGetLocale_InputQuery {
  lang: string;
  namespace: "apps" | "common";
  subnamespace: string;
}
export interface EndpointLocalesGetLocale_OutputOK {
  [k: string]: unknown;
}
export interface EndpointLocalesListUnsupportedModules {
  method: "get";
  input: {};
  output: {
    OK: EndpointLocalesListUnsupportedModules_OutputOK;
  };
  media: null;
}
export interface EndpointUserExists {
  method: "get";
  input: {};
  output: {
    OK: EndpointUserExists_OutputOK;
  };
  media: null;
}
export interface EndpointUserAuthCreateFirstUser {
  method: "post";
  input: {
    body?: EndpointUserAuthCreateFirstUser_InputBody;
  };
  output: {
    CREATED: EndpointUserAuthCreateFirstUser_OutputCREATED;
  };
  media: null;
}
export interface EndpointUserAuthCreateFirstUser_InputBody {
  email: string;
  username: string;
  name: string;
  password: string;
}
export interface EndpointUserAuthCreateFirstUser_OutputCREATED {
  state: "success";
}
export interface EndpointUserMe {
  method: "get";
  input: {};
  output: {
    OK: EndpointUserMe_OutputOK;
  };
  media: null;
}
export interface EndpointUserMe_OutputOK {
  userData: {
    identity: {
      id: string;
      email: string;
      emailVisibility: boolean;
      verified: boolean;
      username: string;
      name: string | null;
      avatar: {
        key: string;
        originalName: string;
        mimeType: string;
        size: number;
        thumbs: {
          size: string;
          key: string;
          width: number;
          height: number;
        }[];
      } | null;
      dateOfBirth: string | null;
    };
    appearance: {
      theme: "system" | "light" | "dark";
      color: string | null;
      bgTemp: string | null;
      bgImage: {
        key: string;
        originalName: string;
        mimeType: string;
        size: number;
        thumbs: {
          size: string;
          key: string;
          width: number;
          height: number;
        }[];
      } | null;
      fontFamily: string | null;
      fontScale: number;
      borderRadiusMultiplier: number;
      bordered: boolean;
      applyThemeToLogin: boolean;
      backdropFilters:
        | (
            | (string | number | boolean | null)
            | {
                [k: string]: unknown;
              }
            | unknown[]
          )
        | null;
    };
    preferences: {
      language: string;
      dashboardLayout:
        | (
            | (string | number | boolean | null)
            | {
                [k: string]: unknown;
              }
            | unknown[]
          )
        | null;
      lockedModules: string[];
    };
    security: {
      hasAPIKeysMasterPassword: boolean;
      twoFAEnabled: boolean;
      hasPasskeys: boolean;
    };
  };
}
export interface EndpointUserSettingsDeleteAvatar {
  method: "post";
  input: {};
  output: {
    NO_CONTENT: EndpointUserSettingsDeleteAvatar_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointUserSettingsUpdateAvatar {
  method: "post";
  input: {};
  output: {
    OK: EndpointUserSettingsUpdateAvatar_OutputOK;
  };
  media: {file: {optional: false}};
}
export interface EndpointUserSettingsUpdateAvatar_OutputOK {
  key: string;
  originalName: string;
  mimeType: string;
  size: number;
  thumbs: {
    size: string;
    key: string;
    width: number;
    height: number;
  }[];
}
export interface EndpointUserSettingsUpdatePassword {
  method: "post";
  input: {
    body?: EndpointUserSettingsUpdatePassword_InputBody;
  };
  output: {
    NO_CONTENT: EndpointUserSettingsUpdatePassword_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointUserSettingsUpdatePassword_InputBody {
  oldPassword: string;
  password: string;
  passwordConfirm: string;
}
export interface EndpointUserSettingsUpdateProfile {
  method: "post";
  input: {
    body?: EndpointUserSettingsUpdateProfile_InputBody;
  };
  output: {
    NO_CONTENT: EndpointUserSettingsUpdateProfile_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointUserSettingsUpdateProfile_InputBody {
  data: {
    username?: string;
    email?: string;
    name?: string;
    dateOfBirth?: string;
  };
}
export interface EndpointUserSettingsGetSmtp {
  method: "get";
  input: {};
  output: {
    OK: EndpointUserSettingsGetSmtp_OutputOK;
  };
  media: null;
}
export interface EndpointUserSettingsGetSmtp_OutputOK {
  host: string;
  port: number;
  secure: boolean;
  username: string;
  passwordConfigured: boolean;
  fromName: string;
  fromEmail: string;
}
export interface EndpointUserSettingsTestSmtp {
  method: "post";
  input: {
    body?: EndpointUserSettingsTestSmtp_InputBody;
  };
  output: {
    NO_CONTENT: EndpointUserSettingsTestSmtp_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointUserSettingsTestSmtp_InputBody {
  recipient: string;
}
export interface EndpointUserSettingsUpdateSmtp {
  method: "post";
  input: {
    body?: EndpointUserSettingsUpdateSmtp_InputBody;
  };
  output: {
    NO_CONTENT: EndpointUserSettingsUpdateSmtp_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointUserSettingsUpdateSmtp_InputBody {
  data: {
    host: string;
    port: number;
    secure: boolean;
    username: string;
    password?: string;
    fromName: string;
    fromEmail: string;
  };
}
export interface EndpointUserPersonalizationDeleteBgImage {
  method: "post";
  input: {};
  output: {
    NO_CONTENT: EndpointUserPersonalizationDeleteBgImage_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointUserPersonalizationLoginTheme {
  method: "get";
  input: {};
  output: {
    OK: EndpointUserPersonalizationLoginTheme_OutputOK;
  };
  media: null;
}
export interface EndpointUserPersonalizationLoginTheme_OutputOK {
  theme: "system" | "light" | "dark";
  color: string;
  bgTemp: string;
  fontFamily: string;
  fontScale: number;
  borderRadiusMultiplier: number;
  bordered: boolean;
  language: string;
}
export interface EndpointUserPersonalizationUpdateBgImage {
  method: "post";
  input: {};
  output: {
    OK: EndpointUserPersonalizationUpdateBgImage_OutputOK;
  };
  media: {file: {optional: false}};
}
export interface EndpointUserPersonalizationUpdateBgImage_OutputOK {
  key: string;
  originalName: string;
  mimeType: string;
  size: number;
  thumbs: {
    size: string;
    key: string;
    width: number;
    height: number;
  }[];
}
export interface EndpointUserPersonalizationUpdatePersonalization {
  method: "post";
  input: {
    body?: EndpointUserPersonalizationUpdatePersonalization_InputBody;
  };
  output: {
    NO_CONTENT: EndpointUserPersonalizationUpdatePersonalization_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointUserPersonalizationUpdatePersonalization_InputBody {
  data: {
    fontFamily?: string;
    theme?: string;
    color?: string;
    bgTemp?: string;
    language?: string;
    fontScale?: number;
    borderRadiusMultiplier?: number;
    bordered?: boolean;
    applyThemeToLogin?: boolean;
    dashboardLayout?: {
      [k: string]: unknown;
    };
    backdropFilters?: {
      [k: string]: unknown;
    };
  };
}
export interface EndpointFontsGoogleGet {
  method: "get";
  input: {
    query?: EndpointFontsGoogleGet_InputQuery;
  };
  output: {
    OK: EndpointFontsGoogleGet_OutputOK;
  };
  media: null;
}
export interface EndpointFontsGoogleGet_InputQuery {
  family: string;
}
export interface EndpointFontsGoogleGet_OutputOK {
  enabled: boolean;
  items?: {
    family: string;
    variants: string[];
    subsets: string[];
    version: string;
    lastModified: string;
    files: {
      "100"?: string;
      "200"?: string;
      "300"?: string;
      "500"?: string;
      "600"?: string;
      "700"?: string;
      "800"?: string;
      "900"?: string;
      regular?: string;
      italic?: string;
      "100italic"?: string;
      "200italic"?: string;
      "300italic"?: string;
      "500italic"?: string;
      "600italic"?: string;
      "700italic"?: string;
      "800italic"?: string;
      "900italic"?: string;
    };
    category: "display" | "handwriting" | "monospace" | "sans-serif" | "serif";
    kind: "webfonts#webfont";
    menu: string;
    colorCapabilities?: ("COLRv0" | "COLRv1" | "SVG")[];
  }[];
}
export interface EndpointFontsGoogleGetForLogin {
  method: "get";
  input: {};
  output: {
    OK: EndpointFontsGoogleGetForLogin_OutputOK;
  };
  media: null;
}
export interface EndpointFontsGoogleGetForLogin_OutputOK {
  enabled: boolean;
  items?: {
    family: string;
    variants: string[];
    subsets: string[];
    version: string;
    lastModified: string;
    files: {
      "100"?: string;
      "200"?: string;
      "300"?: string;
      "500"?: string;
      "600"?: string;
      "700"?: string;
      "800"?: string;
      "900"?: string;
      regular?: string;
      italic?: string;
      "100italic"?: string;
      "200italic"?: string;
      "300italic"?: string;
      "500italic"?: string;
      "600italic"?: string;
      "700italic"?: string;
      "800italic"?: string;
      "900italic"?: string;
    };
    category: "display" | "handwriting" | "monospace" | "sans-serif" | "serif";
    kind: "webfonts#webfont";
    menu: string;
    colorCapabilities?: ("COLRv0" | "COLRv1" | "SVG")[];
  }[];
}
export interface EndpointFontsGoogleList {
  method: "get";
  input: {};
  output: {
    OK: EndpointFontsGoogleList_OutputOK;
  };
  media: null;
}
export interface EndpointFontsGoogleList_OutputOK {
  enabled: boolean;
  items: {
    family: string;
    variants: string[];
    subsets: string[];
    version: string;
    lastModified: string;
    files: {
      "100"?: string;
      "200"?: string;
      "300"?: string;
      "500"?: string;
      "600"?: string;
      "700"?: string;
      "800"?: string;
      "900"?: string;
      regular?: string;
      italic?: string;
      "100italic"?: string;
      "200italic"?: string;
      "300italic"?: string;
      "500italic"?: string;
      "600italic"?: string;
      "700italic"?: string;
      "800italic"?: string;
      "900italic"?: string;
    };
    category: "display" | "handwriting" | "monospace" | "sans-serif" | "serif";
    kind: "webfonts#webfont";
    menu: string;
    colorCapabilities?: ("COLRv0" | "COLRv1" | "SVG")[];
  }[];
}
export interface EndpointFontsCustomGet {
  method: "get";
  input: {
    query?: EndpointFontsCustomGet_InputQuery;
  };
  output: {
    OK: EndpointFontsCustomGet_OutputOK;
  };
  media: null;
}
export interface EndpointFontsCustomGet_InputQuery {
  id: string;
}
export interface EndpointFontsCustomGet_OutputOK {
  id: string;
  displayName: string;
  family: string;
  weight: number;
  created: string;
  updated: string;
  file: {
    key: string;
    originalName: string;
    mimeType: string;
    size: number;
    thumbs: {
      size: string;
      key: string;
      width: number;
      height: number;
    }[];
  } | null;
  previewFile: {
    key: string;
    originalName: string;
    mimeType: string;
    size: number;
    thumbs: {
      size: string;
      key: string;
      width: number;
      height: number;
    }[];
  } | null;
}
export interface EndpointFontsCustomGetForLogin {
  method: "get";
  input: {};
  output: {
    OK: EndpointFontsCustomGetForLogin_OutputOK;
  };
  media: null;
}
export interface EndpointFontsCustomGetForLogin_OutputOK {
  family: string;
  weight: number;
  file: {
    key: string;
    originalName: string;
    mimeType: string;
    size: number;
    thumbs: {
      size: string;
      key: string;
      width: number;
      height: number;
    }[];
  } | null;
}
export interface EndpointFontsCustomList {
  method: "get";
  input: {
    query?: EndpointFontsCustomList_InputQuery;
  };
  output: {
    OK: EndpointFontsCustomList_OutputOK;
  };
  media: null;
}
export interface EndpointFontsCustomList_InputQuery {
  page?: string;
  perPage?: string;
  q?: string;
}
export interface EndpointFontsCustomList_OutputOK {
  items: {
    id: string;
    displayName: string;
    family: string;
    weight: number;
    created: string;
    updated: string;
    file: {
      key: string;
      originalName: string;
      mimeType: string;
      size: number;
      thumbs: {
        size: string;
        key: string;
        width: number;
        height: number;
      }[];
    } | null;
    previewFile: {
      key: string;
      originalName: string;
      mimeType: string;
      size: number;
      thumbs: {
        size: string;
        key: string;
        width: number;
        height: number;
      }[];
    } | null;
  }[];
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
}
export interface EndpointFontsCustomRemove {
  method: "post";
  input: {
    query?: EndpointFontsCustomRemove_InputQuery;
  };
  output: {
    NO_CONTENT: EndpointFontsCustomRemove_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointFontsCustomRemove_InputQuery {
  id: string;
}
export interface EndpointFontsCustomUpload {
  method: "post";
  input: {
    query?: EndpointFontsCustomUpload_InputQuery;
    body?: EndpointFontsCustomUpload_InputBody;
  };
  output: {
    OK: EndpointFontsCustomUpload_OutputOK;
  };
  media: {file: {optional: false}};
}
export interface EndpointFontsCustomUpload_InputQuery {
  id?: string;
}
export interface EndpointFontsCustomUpload_InputBody {
  displayName: string;
  family: string;
  weight: number;
}
export interface EndpointFontsCustomUpload_OutputOK {
  id: string;
  displayName: string;
  family: string;
  weight: number;
  created: string;
  updated: string;
  file: {
    key: string;
    originalName: string;
    mimeType: string;
    size: number;
    thumbs: {
      size: string;
      key: string;
      width: number;
      height: number;
    }[];
  } | null;
  previewFile: {
    key: string;
    originalName: string;
    mimeType: string;
    size: number;
    thumbs: {
      size: string;
      key: string;
      width: number;
      height: number;
    }[];
  } | null;
}
export interface EndpointFontsPinsList {
  method: "get";
  input: {};
  output: {
    OK: EndpointFontsPinsList_OutputOK;
  };
  media: null;
}
export interface EndpointFontsPinsToggle {
  method: "post";
  input: {
    body?: EndpointFontsPinsToggle_InputBody;
  };
  output: {
    NO_CONTENT: EndpointFontsPinsToggle_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointFontsPinsToggle_InputBody {
  family: string;
}
export interface EndpointApiKeysEntriesGet {
  method: "get";
  input: {
    query?: EndpointApiKeysEntriesGet_InputQuery;
  };
  output: {
    OK: EndpointApiKeysEntriesGet_OutputOK;
  };
  media: null;
}
export interface EndpointApiKeysEntriesGet_InputQuery {
  keyId: string;
}
export interface EndpointApiKeysEntriesList {
  method: "get";
  input: {};
  output: {
    OK: EndpointApiKeysEntriesList_OutputOK;
  };
  media: null;
}
export interface EndpointApiKeysEntriesCheckKeys {
  method: "get";
  input: {
    query?: EndpointApiKeysEntriesCheckKeys_InputQuery;
  };
  output: {
    OK: EndpointApiKeysEntriesCheckKeys_OutputOK;
  };
  media: null;
}
export interface EndpointApiKeysEntriesCheckKeys_InputQuery {
  keys: string;
}
export interface EndpointApiKeysEntriesCreate {
  method: "post";
  input: {
    body?: EndpointApiKeysEntriesCreate_InputBody;
  };
  output: {
    CREATED: EndpointApiKeysEntriesCreate_OutputCREATED;
  };
  media: null;
}
export interface EndpointApiKeysEntriesCreate_InputBody {
  keyId: string;
  name: string;
  icon: string;
  key: string;
  exposable: boolean;
}
export interface EndpointApiKeysEntriesCreate_OutputCREATED {
  id: string;
  keyId: string;
  name: string;
  icon: string;
  key: string;
  exposable: boolean;
  created: string;
  updated: string;
}
export interface EndpointApiKeysEntriesUpdate {
  method: "post";
  input: {
    query?: EndpointApiKeysEntriesUpdate_InputQuery;
    body?: EndpointApiKeysEntriesUpdate_InputBody;
  };
  output: {
    OK: EndpointApiKeysEntriesUpdate_OutputOK;
  };
  media: null;
}
export interface EndpointApiKeysEntriesUpdate_InputQuery {
  id: string;
}
export interface EndpointApiKeysEntriesUpdate_InputBody {
  keyId: string;
  name: string;
  icon: string;
  key: string;
  exposable: boolean;
  overrideKey: boolean;
}
export interface EndpointApiKeysEntriesUpdate_OutputOK {
  id: string;
  keyId: string;
  name: string;
  icon: string;
  key: string;
  exposable: boolean;
  created: string;
  updated: string;
}
export interface EndpointApiKeysEntriesRemove {
  method: "post";
  input: {
    query?: EndpointApiKeysEntriesRemove_InputQuery;
  };
  output: {
    NO_CONTENT: EndpointApiKeysEntriesRemove_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointApiKeysEntriesRemove_InputQuery {
  id: string;
}
export interface EndpointAuthOauthAuthorize {
  method: "get";
  input: {
    query?: EndpointAuthOauthAuthorize_InputQuery;
  };
  output: {
    OK: EndpointAuthOauthAuthorize_OutputOK;
  };
  media: null;
}
export interface EndpointAuthOauthAuthorize_InputQuery {
  provider: string;
}
export interface EndpointAuthOauthAuthorize_OutputOK {
  url: string;
  state: string;
}
export interface EndpointAuthOauthVerify {
  method: "post";
  input: {
    body?: EndpointAuthOauthVerify_InputBody;
  };
  output: {
    OK: EndpointAuthOauthVerify_OutputOK;
  };
  media: null;
}
export interface EndpointAuthOauthVerify_InputBody {
  provider: string;
  code: string;
  state: string;
}
export interface EndpointAuthOauthProvidersListEnabled {
  method: "get";
  input: {};
  output: {
    OK: EndpointAuthOauthProvidersListEnabled_OutputOK;
  };
  media: null;
}
export interface EndpointAuthOauthProvidersListOptions {
  method: "get";
  input: {};
  output: {
    OK: EndpointAuthOauthProvidersListOptions_OutputOK;
  };
  media: null;
}
export interface EndpointAuthOauthProvidersUpsert {
  method: "post";
  input: {
    query?: EndpointAuthOauthProvidersUpsert_InputQuery;
    body?: EndpointAuthOauthProvidersUpsert_InputBody;
  };
  output: {
    NO_CONTENT: EndpointAuthOauthProvidersUpsert_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointAuthOauthProvidersUpsert_InputQuery {
  provider: string;
}
export interface EndpointAuthOauthProvidersUpsert_InputBody {
  clientId: string;
  clientSecret: string;
}
export interface EndpointAuthOauthProvidersToggle {
  method: "post";
  input: {
    query?: EndpointAuthOauthProvidersToggle_InputQuery;
  };
  output: {
    NO_CONTENT: EndpointAuthOauthProvidersToggle_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointAuthOauthProvidersToggle_InputQuery {
  id: string;
}
export interface EndpointAuthOauthProvidersRemove {
  method: "post";
  input: {
    query?: EndpointAuthOauthProvidersRemove_InputQuery;
  };
  output: {
    NO_CONTENT: EndpointAuthOauthProvidersRemove_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointAuthOauthProvidersRemove_InputQuery {
  id: string;
}
export interface EndpointAuthPasskeyCredentialsList {
  method: "get";
  input: {};
  output: {
    OK: EndpointAuthPasskeyCredentialsList_OutputOK;
  };
  media: null;
}
export interface EndpointAuthPasskeyCredentialsRename {
  method: "post";
  input: {
    body?: EndpointAuthPasskeyCredentialsRename_InputBody;
  };
  output: {
    NO_CONTENT: EndpointAuthPasskeyCredentialsRename_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointAuthPasskeyCredentialsRename_InputBody {
  id: string;
  name: string;
}
export interface EndpointAuthPasskeyCredentialsRemove {
  method: "post";
  input: {
    body?: EndpointAuthPasskeyCredentialsRemove_InputBody;
  };
  output: {
    NO_CONTENT: EndpointAuthPasskeyCredentialsRemove_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointAuthPasskeyCredentialsRemove_InputBody {
  id: string;
  password: string;
}
export interface EndpointAuthPasskeyLoginAvailable {
  method: "get";
  input: {};
  output: {
    OK: EndpointAuthPasskeyLoginAvailable_OutputOK;
  };
  media: null;
}
export interface EndpointAuthPasskeyLoginOptions {
  method: "post";
  input: {};
  output: {
    OK: EndpointAuthPasskeyLoginOptions_OutputOK;
  };
  media: null;
}
export interface EndpointAuthPasskeyLoginOptions_OutputOK {
  flowId: string;
  options: {
    challenge: string;
    rpId?: string;
    timeout?: number;
    userVerification?: "discouraged" | "preferred" | "required";
    allowCredentials?: {
      id: string;
      type: string;
      transports?: string[];
    }[];
    hints?: ("hybrid" | "security-key" | "client-device")[];
  };
}
export interface EndpointAuthPasskeyLoginVerify {
  method: "post";
  input: {
    body?: EndpointAuthPasskeyLoginVerify_InputBody;
  };
  output: {
    OK: EndpointAuthPasskeyLoginVerify_OutputOK;
  };
  media: null;
}
export interface EndpointAuthPasskeyLoginVerify_InputBody {
  flowId: string;
  response: {
    id: string;
    rawId: string;
    type: "public-key";
    authenticatorAttachment?: string;
    clientExtensionResults: unknown;
    response: {
      clientDataJSON: string;
      authenticatorData: string;
      signature: string;
      userHandle?: string;
    };
  };
}
export interface EndpointAuthPasskeyLoginVerify_OutputOK {
  accessToken: string;
}
export interface EndpointAuthPasskeyRegisterOptions {
  method: "post";
  input: {};
  output: {
    OK: EndpointAuthPasskeyRegisterOptions_OutputOK;
  };
  media: null;
}
export interface EndpointAuthPasskeyRegisterOptions_OutputOK {
  flowId: string;
  options: {
    rp: {
      name: string;
      id?: string;
    };
    user: {
      id: string;
      name: string;
      displayName: string;
    };
    challenge: string;
    pubKeyCredParams: {
      alg: number;
      type: "public-key";
    }[];
    timeout?: number;
    attestation?: "direct" | "enterprise" | "indirect" | "none";
    authenticatorSelection?: {
      authenticatorAttachment?: "cross-platform" | "platform";
      residentKey?: "discouraged" | "preferred" | "required";
      requireResidentKey?: boolean;
      userVerification?: "discouraged" | "preferred" | "required";
    };
    excludeCredentials?: {
      id: string;
      type: string;
      transports?: string[];
    }[];
    hints?: ("hybrid" | "security-key" | "client-device")[];
    extensions?: {
      [k: string]: unknown;
    };
  };
}
export interface EndpointAuthPasskeyRegisterVerify {
  method: "post";
  input: {
    body?: EndpointAuthPasskeyRegisterVerify_InputBody;
  };
  output: {
    OK: EndpointAuthPasskeyRegisterVerify_OutputOK;
  };
  media: null;
}
export interface EndpointAuthPasskeyRegisterVerify_InputBody {
  flowId: string;
  name: string;
  response: {
    id: string;
    rawId: string;
    type: "public-key";
    authenticatorAttachment?: string;
    clientExtensionResults: unknown;
    response: {
      clientDataJSON: string;
      attestationObject: string;
      authenticatorData?: string;
      transports?: string[];
      publicKeyAlgorithm?: number;
      publicKey?: string;
    };
  };
}
export interface EndpointAuthPasskeyRegisterVerify_OutputOK {
  id: string;
  name: string;
}
export interface EndpointAuthPasswordResetRequest {
  method: "post";
  input: {};
  output: {
    NO_CONTENT: EndpointAuthPasswordResetRequest_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointAuthPasswordResetReset {
  method: "post";
  input: {
    body?: EndpointAuthPasswordResetReset_InputBody;
  };
  output: {
    NO_CONTENT: EndpointAuthPasswordResetReset_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointAuthPasswordResetReset_InputBody {
  token: string;
  password: string;
  passwordConfirm: string;
}
export interface EndpointAuthSessionLogin {
  method: "post";
  input: {
    body?: EndpointAuthSessionLogin_InputBody;
  };
  output: {
    OK: EndpointAuthSessionLogin_OutputOK;
  };
  media: null;
}
export interface EndpointAuthSessionLogin_InputBody {
  emailOrUsername: string;
  password: string;
}
export interface EndpointAuthSessionLogout {
  method: "post";
  input: {};
  output: {
    OK: EndpointAuthSessionLogout_OutputOK;
  };
  media: null;
}
export interface EndpointAuthSessionRefresh {
  method: "post";
  input: {};
  output: {
    OK: EndpointAuthSessionRefresh_OutputOK;
  };
  media: null;
}
export interface EndpointAuthSessionRefresh_OutputOK {
  accessToken: string;
}
export interface EndpointAuthStepUpVerify {
  method: "post";
  input: {
    body?: EndpointAuthStepUpVerify_InputBody;
  };
  output: {
    NO_CONTENT: EndpointAuthStepUpVerify_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointAuthTwoFactorGenerate {
  method: "post";
  input: {};
  output: {
    OK: EndpointAuthTwoFactorGenerate_OutputOK;
  };
  media: null;
}
export interface EndpointAuthTwoFactorGenerate_OutputOK {
  tid: string;
  link: string;
}
export interface EndpointAuthTwoFactorEnable {
  method: "post";
  input: {
    body?: EndpointAuthTwoFactorEnable_InputBody;
  };
  output: {
    NO_CONTENT: EndpointAuthTwoFactorEnable_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointAuthTwoFactorEnable_InputBody {
  otp: string;
  tid: string;
}
export interface EndpointAuthTwoFactorDisable {
  method: "post";
  input: {
    body?: EndpointAuthTwoFactorDisable_InputBody;
  };
  output: {
    NO_CONTENT: EndpointAuthTwoFactorDisable_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointAuthTwoFactorDisable_InputBody {
  otp: string;
}
export interface EndpointAuthTwoFactorVerify {
  method: "post";
  input: {
    body?: EndpointAuthTwoFactorVerify_InputBody;
  };
  output: {
    OK: EndpointAuthTwoFactorVerify_OutputOK;
  };
  media: null;
}
export interface EndpointAuthTwoFactorVerify_InputBody {
  otp: string;
  tid: string;
}
export interface EndpointAuthTwoFactorVerify_OutputOK {
  accessToken: string;
}
export interface EndpointPixabaySearchImages {
  method: "get";
  input: {
    query?: EndpointPixabaySearchImages_InputQuery;
  };
  output: {
    OK: EndpointPixabaySearchImages_OutputOK;
  };
  media: null;
}
export interface EndpointPixabaySearchImages_InputQuery {
  q: string;
  page: string;
  type: "all" | "photo" | "illustration" | "vector";
  category?:
    | "backgrounds"
    | "fashion"
    | "nature"
    | "science"
    | "education"
    | "feelings"
    | "health"
    | "people"
    | "religion"
    | "places"
    | "animals"
    | "industry"
    | "computer"
    | "food"
    | "sports"
    | "transportation"
    | "travel"
    | "buildings"
    | "business"
    | "music";
  colors?:
    | (
        | "grayscale"
        | "transparent"
        | "red"
        | "orange"
        | "yellow"
        | "green"
        | "turquoise"
        | "blue"
        | "lilac"
        | "pink"
        | "white"
        | "gray"
        | "black"
        | "brown"
      )
    | null;
  editors_choice: "true" | "false";
}
export interface EndpointPixabaySearchImages_OutputOK {
  total: number;
  hits: {
    id: string;
    thumbnail: {
      url: string;
      width: number;
      height: number;
    };
    imageURL: string;
  }[];
}
export interface EndpointLocationsSearch {
  method: "get";
  input: {
    query?: EndpointLocationsSearch_InputQuery;
  };
  output: {
    OK: EndpointLocationsSearch_OutputOK;
  };
  media: null;
}
export interface EndpointLocationsSearch_InputQuery {
  q: string;
}
export interface EndpointModuleManagerCheckModuleAvailability {
  method: "get";
  input: {
    query?: EndpointModuleManagerCheckModuleAvailability_InputQuery;
  };
  output: {
    OK: EndpointModuleManagerCheckModuleAvailability_OutputOK;
  };
  media: null;
}
export interface EndpointModuleManagerCheckModuleAvailability_InputQuery {
  id: string;
}
export interface EndpointModuleManagerList {
  method: "get";
  input: {};
  output: {
    OK: EndpointModuleManagerList_OutputOK;
  };
  media: null;
}
export interface EndpointModuleManagerManifest {
  method: "get";
  input: {};
  output: {
    OK: EndpointModuleManagerManifest_OutputOK;
  };
  media: null;
}
export interface EndpointModuleManagerManifest_OutputOK {
  modules: {
    name: string;
    id: string;
    namespace: string;
    displayName: string;
    icon: string;
    category: string;
    remoteEntryUrl: string;
    APIKeyAccess?: {
      [k: string]: {
        usage: string;
        required: boolean;
      };
    };
    hasProvider: boolean;
    hidden?: boolean;
    subsection?: {
      label: string;
      icon: string;
      path: string;
    }[];
  }[];
}
export interface EndpointModuleManagerWidgets {
  method: "get";
  input: {};
  output: {
    OK: EndpointModuleManagerWidgets_OutputOK;
  };
  media: null;
}
export interface EndpointModuleManagerToggleModuleLock {
  method: "post";
  input: {
    body?: EndpointModuleManagerToggleModuleLock_InputBody;
  };
  output: {
    NO_CONTENT: EndpointModuleManagerToggleModuleLock_OutputNO_CONTENT;
  };
  media: null;
}
export interface EndpointModuleManagerToggleModuleLock_InputBody {
  moduleId: string;
  locked: boolean;
}
export interface EndpointModuleManagerCategoriesAiTranslate {
  method: "post";
  input: {
    body?: EndpointModuleManagerCategoriesAiTranslate_InputBody;
  };
  output: {
    OK: EndpointModuleManagerCategoriesAiTranslate_OutputOK;
  };
  media: null;
}
export interface EndpointModuleManagerCategoriesAiTranslate_InputBody {
  key: string;
  languages: string[];
}
export interface EndpointModuleManagerCategoriesList {
  method: "get";
  input: {};
  output: {
    OK: EndpointModuleManagerCategoriesList_OutputOK;
  };
  media: null;
}
export interface EndpointModuleManagerCategoriesList_OutputOK {
  [k: string]: {
    [k: string]: string;
  };
}
export interface EndpointModuleManagerCategoriesUpdate {
  method: "post";
  input: {
    body?: EndpointModuleManagerCategoriesUpdate_InputBody;
  };
  output: {
    OK: EndpointModuleManagerCategoriesUpdate_OutputOK;
  };
  media: null;
}
export interface EndpointModuleManagerCategoriesUpdate_InputBody {
  data: {
    [k: string]: {
      [k: string]: string;
    };
  };
}
export interface EndpointModuleManagerCategoriesUpdate_OutputOK {
  success: boolean;
}
export interface EndpointAiImageGenerationGenerateImage {
  method: "post";
  input: {
    body?: EndpointAiImageGenerationGenerateImage_InputBody;
  };
  output: {
    OK: EndpointAiImageGenerationGenerateImage_OutputOK;
  };
  media: null;
}
export interface EndpointAiImageGenerationGenerateImage_InputBody {
  prompt: string;
}
export interface EndpointFilesGet {
  method: "get";
  input: {
    query?: EndpointFilesGet_InputQuery;
  };
  output: any;
  media: null;
}
export interface EndpointFilesGet_InputQuery {
  key: string;
  thumb?: string;
  download?: string;
}
export interface EndpointPing {
  method: "post";
  input: {
    body?: EndpointPing_InputBody;
  };
  output: {
    OK: EndpointPing_OutputOK;
  };
  media: null;
}
export interface EndpointPing_InputBody {
  timestamp: number;
}
export interface EndpointStatus {
  method: "get";
  input: {};
  output: {
    OK: EndpointStatus_OutputOK;
  };
  media: null;
}
export interface EndpointStatus_OutputOK {
  environment: string;
}
