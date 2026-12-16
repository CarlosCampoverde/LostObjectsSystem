import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';

@Injectable()
export class CodigoService {
  private readonly pepper: string;

  constructor(private readonly config: ConfigService) {
    this.pepper = this.config.getOrThrow<string>('OTP_PEPPER');
  }

  generar(): string {
    return randomInt(0, 1_000_000).toString().padStart(6, '0');
  }

  resumen(codigo: string): string {
    return createHmac('sha256', this.pepper).update(codigo).digest('hex');
  }

  coincide(codigo: string, resumen: string): boolean {
    if (!/^\d{6}$/.test(codigo) || !/^[a-f0-9]{64}$/.test(resumen)) {
      return false;
    }
    const calculado = Buffer.from(this.resumen(codigo), 'hex');
    const esperado = Buffer.from(resumen, 'hex');
    return timingSafeEqual(calculado, esperado);
  }
}