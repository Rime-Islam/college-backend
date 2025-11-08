import axios from 'axios';
import { setValue } from "node-global-storage";
import { Request, Response, NextFunction } from 'express';
import config from '../../config';

// let bkashToken: string | null = null;
// let tokenExpiry: number | null = null;



export const bkashAuth = async (req: Request, res: Response, next: NextFunction) => {
  // const now = Date.now();
  // if (bkashToken && tokenExpiry && now < tokenExpiry) {
  //   req.headers['Authorization'] = bkashToken;
  //   return next();
  // }

  try {
    const { data } = await axios.post(`${config.bkash_grant_token_url}`, {
      app_key: config.bkash_api_key,
      app_secret: config.bkash_secret_key,
    }, {
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        username: config.bkash_username!,
        password: config.bkash_password!,
      },
    });
    console.log(data, 'data from bkash.ts');
    setValue('id_token', data?.id_token, { protected: true })
    // bkashToken = `Bearer ${data.id_token}`;
    // tokenExpiry = now + data.expires_in * 1000;

    // req.headers['Authorization'] = bkashToken;
    // res.locals.bkashToken = bkashToken;

    next()
  } catch (error) {
    if (error instanceof Error) {
      console.log(error.message);
    } else {
      console.log('An unknown error occurred', error);
    }

  }

};