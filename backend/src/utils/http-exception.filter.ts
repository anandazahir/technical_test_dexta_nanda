import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse: any =
      exception instanceof HttpException ? exception.getResponse() : null;

    // 1. Error 401 (Unauthorized)
    if (status === HttpStatus.UNAUTHORIZED) {
      return response.status(status).json({
        message: exceptionResponse?.message || 'unauthorized',
        status: 401,
      });
    }

    // 2. Error 422 / 400 (Validation / Invalid Parameter)
    if (
      status === HttpStatus.BAD_REQUEST ||
      status === HttpStatus.UNPROCESSABLE_ENTITY
    ) {
      const isArrayMessage = Array.isArray(exceptionResponse?.message);
      const req = ctx.getRequest();
      const requestBody = req.body || {};
      const isBodyEmpty = Object.keys(requestBody).length === 0;
      const isPostOrPut = req.method === 'POST' || req.method === 'PUT';
      //BODY KOSONG ({}) ---
      if (isBodyEmpty && isPostOrPut) {
        return response.status(HttpStatus.BAD_REQUEST).json({
          meta: {
            status: HttpStatus.BAD_REQUEST,
            developer_message: 'Invalid Parameter',
            message: 'parameter empty', // Sesuai permintaan Anda
          },
        });
      }

      if (isArrayMessage) {
        //PROPERTY ASING (Salah Ketik) ---
        const unknownPropMsg = exceptionResponse.message.find((msg: string) =>
          msg.includes('should not exist'),
        );

        if (unknownPropMsg) {
          return response.status(HttpStatus.BAD_REQUEST).json({
            meta: {
              status: HttpStatus.BAD_REQUEST,
              developer_message: 'Invalid Parameter',
              message: unknownPropMsg,
            },
          });
        }

        //VALIDASI ISI (DTO Gagal) ---
        return response.status(HttpStatus.UNPROCESSABLE_ENTITY).json({
          meta: {
            status: HttpStatus.UNPROCESSABLE_ENTITY,
            developer_message: 'Invalid Parameter',
            message: exceptionResponse.message,
          },
        });
      }

      //THROW MANUAL DARI SERVICE ---
      return response.status(status).json({
        meta: {
          status: status,
          developer_message: 'Invalid Parameter',
          message: exceptionResponse?.message || 'Parameter Invalid',
        },
      });
    }

    //Error 404 (Not Found)
    if (status === HttpStatus.NOT_FOUND) {
      return response.status(status).json({
        meta: {
          status: 404,
          developer_message: 'Not found',
          message: exceptionResponse?.message || 'Data not found',
        },
      });
    }

    //Error 405 (Method Not Allowed)
    if (status === HttpStatus.METHOD_NOT_ALLOWED) {
      return response.status(status).json({
        meta: {
          status: 405,
          developer_message: 'Method Not Allowed',
          message: 'Method Not Allowed',
        },
      });
    }

    //Error 500 (Internal Server Error)
    return response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      meta: {
        status: 500,
        developer_message: 'Internal Server Error',
        message:
          exception instanceof Error
            ? exception.message
            : 'Internal Server Error',
      },
    });
  }
}
