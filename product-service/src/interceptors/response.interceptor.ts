import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  data: T;
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, Response<T>> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    return next.handle().pipe(
      map(
        ({
          message = 'Success',
          statusCode = 200,
          data,
        }: {
          message: string;
          statusCode: number;
          data: any;
        }) => ({
          message,
          statusCode,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
          data,
        }),
      ),
    );
  }
}
