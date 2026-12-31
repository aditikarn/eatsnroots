import type { Product } from '../types';

import bagFrontPng from '../assets/bag-flow/enr-bag-front.png';
import bagBackPng from '../assets/bag-flow/enr-bag-back.png';
import cutoutRoyal6Suta from '../assets/bag-flow/cutout-royal-6suta.png';
import cutoutHimalayanSalt from '../assets/bag-flow/cutout-himalayan-salt.png';
import cutoutPeriPeri from '../assets/bag-flow/cutout-peri-peri.png';
import cutoutJaggeryCardamom from '../assets/bag-flow/cutout-jaggery-cardamom.png';
import cutoutMintPudina from '../assets/bag-flow/cutout-mint-pudina.png';
import cutout5SutaClassic from '../assets/bag-flow/cutout-5suta-classic.png';

export const BAG_FRONT_URL = bagFrontPng;
export const BAG_BACK_URL = bagBackPng;

export const ALL_BAG_FLOW_ASSETS: string[] = [
  bagFrontPng,
  bagBackPng,
  cutoutRoyal6Suta,
  cutoutHimalayanSalt,
  cutoutPeriPeri,
  cutoutJaggeryCardamom,
  cutoutMintPudina,
  cutout5SutaClassic,
];

const CUTOUT_BY_ID: Record<string, string> = {
  'prod-royal-6suta': cutoutRoyal6Suta,
  'prod-himalayan-salt': cutoutHimalayanSalt,
  'prod-peri-peri': cutoutPeriPeri,
  'prod-jaggery-cardamom': cutoutJaggeryCardamom,
  'prod-mint-pudina': cutoutMintPudina,
  'prod-5suta-classic': cutout5SutaClassic,
};

/**
 * Resolves the crisp transparent RGBA pouch/sack cutout for any Eats nRoots product.
 * Falls back cleanly to a rounded framed cutout of product.images[0] for newly added Admin products.
 */
export function getProductCutout(product: Product): { src: string; isTransparentCutout: boolean } {
  const direct = CUTOUT_BY_ID[product.id];
  if (direct) return { src: direct, isTransparentCutout: true };

  const key = `${product.slug} ${product.name}`.toLowerCase();
  if (key.includes('6-suta') || key.includes('royal')) {
    return { src: cutoutRoyal6Suta, isTransparentCutout: true };
  }
  if (key.includes('pink-salt') || key.includes('himalayan') || key.includes('pepper')) {
    return { src: cutoutHimalayanSalt, isTransparentCutout: true };
  }
  if (key.includes('peri') || key.includes('chili') || key.includes('chilli')) {
    return { src: cutoutPeriPeri, isTransparentCutout: true };
  }
  if (key.includes('jaggery') || key.includes('gur') || key.includes('cardamom')) {
    return { src: cutoutJaggeryCardamom, isTransparentCutout: true };
  }
  if (key.includes('mint') || key.includes('pudina')) {
    return { src: cutoutMintPudina, isTransparentCutout: true };
  }
  if (key.includes('5-suta') || key.includes('classic') || key.includes('everyday')) {
    return { src: cutout5SutaClassic, isTransparentCutout: true };
  }

  return { src: product.images[0] || cutoutRoyal6Suta, isTransparentCutout: false };
}
