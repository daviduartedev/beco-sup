/** Caminho público de uma foto do bucket. A rota /midia aplica as regras de acesso. */
export function mediaUrl(path: string) {
  return `/midia/${path.split("/").map(encodeURIComponent).join("/")}`;
}
