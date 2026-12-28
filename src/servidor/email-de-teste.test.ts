import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  emailDeTesteLigado,
  mandarEmailDeTeste,
  montarMensagem,
} from "./email-de-teste";

vi.mock("server-only", () => ({}));
const buscar = vi.fn();

beforeEach(() => {
  vi.stubGlobal("fetch", buscar);
  vi.stubEnv("RESEND_API_KEY", "chave-de-mentira");
  vi.stubEnv("EMAIL_DE_TESTE", "dono@example.com");
  vi.stubEnv("VERCEL_ENV", "preview");
  buscar.mockReset();
  buscar.mockImplementation(async () => new Response("{}"));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("e-mail de teste", () => {
  it("fica desligado no site público, sem chave ou sem destino válido", async () => {
    expect(emailDeTesteLigado()).toBe(true);
    for (const [nome, valor] of [
      ["VERCEL_ENV", "production"],
      ["RESEND_API_KEY", " "],
      ["EMAIL_DE_TESTE", ""],
      ["EMAIL_DE_TESTE", "a@example.com, b@example.com"],
    ]) {
      const antes = process.env[nome];
      vi.stubEnv(nome, valor);
      expect(emailDeTesteLigado(), `${nome}=${valor}`).toBe(false);
      await expect(mandarEmailDeTeste()).rejects.toThrow();
      vi.stubEnv(nome, antes);
    }
    expect(buscar).not.toHaveBeenCalled();
  });

  it("manda só para o endereço guardado", async () => {
    expect(await mandarEmailDeTeste()).toEqual({ enviado: true });
    expect(buscar).toHaveBeenCalledTimes(1);
    const corpo = JSON.parse(buscar.mock.calls[0][1].body);
    expect(corpo).toEqual({
      from: "Azuv <onboarding@resend.dev>",
      to: ["dono@example.com"],
      ...montarMensagem(),
    });
  });

  it("avisa que não tem valor fiscal no texto e na versão visual", () => {
    const { subject, text, html } = montarMensagem();
    expect(subject).toContain("Teste");
    for (const parte of [text, html]) {
      expect(parte).toContain("não tem valor fiscal");
      expect(parte).toContain("23.01.01");
    }
  });

  it("explica as falhas", async () => {
    for (const status of [400, 401, 403, 429, 500]) {
      buscar.mockResolvedValue(new Response("{}", { status }));
      expect(await mandarEmailDeTeste()).toMatchObject({ enviado: false });
    }
    buscar.mockRejectedValue(new Error());
    expect(await mandarEmailDeTeste()).toMatchObject({ enviado: false });
  });
});
