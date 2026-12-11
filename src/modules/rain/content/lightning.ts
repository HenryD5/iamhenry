// Rayos: detector GLM del satélite GOES-19 (GOES-East), archivos L2 LCFA públicos de
// NOAA en S3, uno cada 20 segundos, sin clave.
export const GLM_BUCKET_URL = "https://noaa-goes19.s3.amazonaws.com";
export const GLM_PRODUCT_PREFIX = "GLM-L2-LCFA";
// Minutos de rayos que se muestran y cuántos archivos se bajan a la vez.
export const LIGHTNING_WINDOW_MINUTES = 10;
export const LIGHTNING_DOWNLOAD_CONCURRENCY = 10;
// Margen alrededor del recuadro del departamento, en grados.
export const LIGHTNING_MARGIN_DEGREES = 1;
