import { test, expect } from "@playwright/test";
import path from "path";

const OPERADOR_EMAIL = "jairoogomez@gmail.com";
const OPERADOR_CONTRASENA = "12012289";
const EMPRESA_EMAIL = "3062059710309@ingenieria.usac.edu.gt";
const EMPRESA_CONTRASENA = "12012289";

const FIXTURES = [
  path.join(process.cwd(), "tests/fixtures/foto1.jpeg"),
  path.join(process.cwd(), "tests/fixtures/foto2.webp"),
  path.join(process.cwd(), "tests/fixtures/foto3.jpeg"),
];

async function loginOperador(page) {
  await page.goto("/login");

  await page
    .locator('input[type="email"], input[name="email"]')
    .fill(OPERADOR_EMAIL);
  await page
    .locator('input[type="password"], input[name="password"]')
    .fill(OPERADOR_CONTRASENA);

  await page.getByRole("button", { name: /ingresar/i }).click();

  await expect(page).toHaveURL(/operador\/dashboard/, { timeout: 10000 });
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
}

async function loginEmpresa(page) {
  await page.goto("/login");

  await page
    .locator('input[type="email"], input[name="email"]')
    .fill(EMPRESA_EMAIL);
  await page
    .locator('input[type="password"], input[name="password"]')
    .fill(EMPRESA_CONTRASENA);

  await page.getByRole("button", { name: /ingresar/i }).click();

  await expect(page).toHaveURL(/empresa\/dashboard/, { timeout: 10000 });
  await expect(
    page.getByRole("link", { name: "Rutas", exact: true }),
  ).toBeVisible();
}

async function cerrarSesion(page) {
  await page.getByRole("button", { name: /Cerrar sesion/i }).click();

  await expect(page).toHaveURL(/login/, { timeout: 10000 });
  await expect(
    page.locator('input[type="email"], input[name="email"]'),
  ).toBeVisible();
}

async function llenarFormularioServicio(page, datos) {
  await page.getByPlaceholder("Servicio Express").fill(datos.nombre);
  await page.getByPlaceholder("Ciudad Guatemala").fill(datos.zona);
  await page.getByPlaceholder("50").fill(datos.capacidad);
  await page.getByPlaceholder("100").fill(datos.precio);
  await page.getByPlaceholder(/Describe el servicio/i).fill(datos.descripcion);

  if (datos.fotos?.length) {
    await page.locator('input[type="file"]').setInputFiles(datos.fotos);
  }
}

async function crearServicio(page, overrides = {}) {
  const timestamp = Date.now();
  const datos = {
    nombre: `Servicio E2E ${timestamp}`,
    zona: "Ciudad Guatemala",
    capacidad: "50",
    precio: "100",
    descripcion: "Servicio creado desde una prueba E2E de flujo completo.",
    fotos: FIXTURES,
    ...overrides,
  };

  await page.goto("/operador/servicios/nuevo");
  await expect(
    page.getByRole("heading", { name: /Registrar servicio de envío/i }),
  ).toBeVisible();

  await llenarFormularioServicio(page, datos);
  await page.getByRole("button", { name: /^Crear servicio$/i }).click();

  await expect(page).toHaveURL(/operador\/servicios/);
  await expect(page.getByText(datos.nombre)).toBeVisible();

  return datos;
}

function servicioCard(page, nombreServicio) {
  return page.getByRole("article").filter({ hasText: nombreServicio });
}

test.describe("E2E -- ", () => {
  test("1. Operador: crea un servicio, lo suspende, filtra suspendidos y cierra sesion", async ({
    page,
  }) => {
    await loginOperador(page);

    const servicio = await crearServicio(page, {
      nombre: `Servicio Suspender E2E ${Date.now()}`,
    });
    const card = servicioCard(page, servicio.nombre);

    await expect(card).toContainText("ACTIVO");
    await card.getByRole("button", { name: /Suspender/i }).click();
    await expect(card).toContainText("SUSPENDIDO");

    await page.getByRole("button", { name: /Suspendidos/i }).click();
    await expect(servicioCard(page, servicio.nombre)).toBeVisible();

    await cerrarSesion(page);
  });

  test("2. Operador: crea un servicio con 3 imagenes, lo ve en el listado y cierra sesion", async ({
    page,
  }) => {
    await loginOperador(page);

    const servicio = await crearServicio(page);
    const card = servicioCard(page, servicio.nombre);

    await expect(card).toContainText("ACTIVO");
    await expect(card).toContainText(servicio.zona);
    await expect(card).toContainText(`Q${Number(servicio.precio).toFixed(2)}`);

    await cerrarSesion(page);
  });

  test("3. Operador: intenta crear sin fotos, ve validacion, cancela y cierra sesion", async ({
    page,
  }) => {
    await loginOperador(page);

    await page.goto("/operador/servicios/nuevo");
    await llenarFormularioServicio(page, {
      nombre: `Servicio sin fotos E2E ${Date.now()}`,
      zona: "Ciudad Guatemala",
      capacidad: "40",
      precio: "90",
      descripcion: "Servicio usado para validar que las fotos sean obligatorias.",
      fotos: [],
    });

    await page.getByRole("button", { name: /^Crear servicio$/i }).click();
    await expect(
      page.getByText(/Debes subir mínimo 3 fotografías/i),
    ).toBeVisible();

    await page.getByRole("button", { name: /^Cancelar$/i }).click();
    await expect(page).toHaveURL(/operador\/servicios/);

    await cerrarSesion(page);
  });

  test("4. Empresa: crea una ruta manual, la edita y cierra sesion", async ({
    page,
  }) => {
    await loginEmpresa(page);

    await page.goto("/empresa/rutas");
    await expect(
      page.getByRole("heading", { name: /Agregar Ruta Manual/i }),
    ).toBeVisible();

    const timestamp = Date.now();
    const origen = `Origen E2E ${timestamp}`;
    const destino = `Destino E2E ${timestamp}`;
    const destinoEditado = `Destino Editado E2E ${timestamp}`;
    const formInputs = page.locator("form").first().locator("input");

    await formInputs.nth(0).fill(origen);
    await formInputs.nth(1).fill(destino);
    await formInputs.nth(2).fill("2027-10-18T08:30");
    await formInputs.nth(3).fill("185.75");
    await page.getByRole("button", { name: /Crear Ruta/i }).click();

    await expect(page.getByText(/Ruta creada exitosamente/i)).toBeVisible({
      timeout: 10000,
    });

    const row = page.getByRole("row").filter({ hasText: origen });
    await expect(row).toContainText(destino);
    await expect(row).toContainText("Q. 185.75");

    await row.getByRole("button", { name: /Editar/i }).click();
    await expect(
      page.getByRole("heading", { name: /Editar Ruta/i }),
    ).toBeVisible();

    await formInputs.nth(1).fill(destinoEditado);
    await formInputs.nth(3).fill("210.50");
    await page.getByRole("button", { name: /Guardar Cambios/i }).click();

    await expect(page.getByText(/Ruta actualizada exitosamente/i)).toBeVisible({
      timeout: 10000,
    });
    await expect(row).toContainText(destinoEditado);
    await expect(row).toContainText("Q. 210.50");

    await cerrarSesion(page);
  });

  test("5. Empresa: registra un vehiculo, edita su capacidad y cierra sesion", async ({
    page,
  }) => {
    await loginEmpresa(page);

    await page.goto("/empresa/flota");
    await expect(
      page.getByRole("heading", { name: /Agregar Vehículo Manual/i }),
    ).toBeVisible();

    const placa = `E2E${String(Date.now()).slice(-4)}`;
    const formInputs = page.locator("form input");

    await formInputs.nth(0).fill("Camion E2E");
    await formInputs.nth(1).fill(placa);
    await formInputs.nth(2).fill("1200");
    await page.getByRole("button", { name: /Registrar Vehículo/i }).click();

    await expect(page.getByText(/Vehículo registrado exitosamente/i)).toBeVisible({
      timeout: 10000,
    });

    const row = page.getByRole("row").filter({ hasText: placa });
    await expect(row).toContainText("Camion E2E");
    await expect(row).toContainText("1200");

    await row.getByRole("button", { name: /Editar/i }).click();
    await expect(
      page.getByRole("heading", { name: /Editar Vehículo/i }),
    ).toBeVisible();

    await formInputs.nth(2).fill("1500");
    await page.getByRole("button", { name: /Guardar Cambios/i }).click();

    await expect(
      page.getByText(/Vehículo actualizado exitosamente/i),
    ).toBeVisible({ timeout: 10000 });
    await expect(row).toContainText("1500");

    await cerrarSesion(page);
  });
});
