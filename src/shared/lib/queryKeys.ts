/**
 * Chaves de consulta que mais de uma feature precisa conhecer. As demais ficam na
 * própria feature.
 */

/** A home junta banners, avisos e informes: quem altera um deles deve invalidá-la. */
export const homeDashboardKey = ['home', 'dashboard'] as const;
