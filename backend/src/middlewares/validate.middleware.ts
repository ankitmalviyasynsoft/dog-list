import type { NextFunction, Request, Response } from "express";
import type { ZodTypeAny } from "zod";

export interface ValidationSchemas {
  body?: ZodTypeAny;
  params?: ZodTypeAny;
  query?: ZodTypeAny;
}

export interface ValidatedData<TBody = unknown, TParams = unknown, TQuery = unknown> {
  body: TBody;
  params: TParams;
  query: TQuery;
}

export function validate(schemas: ValidationSchemas) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validated: ValidatedData = {
        body: schemas.body ? schemas.body.parse(req.body) : req.body,
        params: schemas.params ? schemas.params.parse(req.params) : req.params,
        query: schemas.query ? schemas.query.parse(req.query) : req.query,
      };
      res.locals.validated = validated;
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function getValidated<TBody = unknown, TParams = unknown, TQuery = unknown>(
  res: Response
): ValidatedData<TBody, TParams, TQuery> {
  return res.locals.validated as ValidatedData<TBody, TParams, TQuery>;
}
