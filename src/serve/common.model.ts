export interface DataBody<T> {
  total?: number;
  list?: T;
}

export interface ApiRes<T> {
  code: number;
  status: number;
  message: string;
  data: T & DataBody<T>
  error: string
  timestamp: string
}

export interface ApiResObj {
  code: number;
  message: string;
  data?: object;
}

export const APICODE = {
  OK: 200,
  LOGIN: 302,
  ERROR: 500
};

export interface UserInfo {
  username?: string;
  name?: string;
  avatar?: string;
}

export interface BasicPage {
  current?: number;
  size?: number;
}
export interface UserPreference{
   user?: string;
}

