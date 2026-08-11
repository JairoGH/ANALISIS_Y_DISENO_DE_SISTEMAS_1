from datetime import timedelta

from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone
from django.utils.dateparse import parse_datetime

from apps.operators.models import Reservacion, ServicioEnvio
from apps.users.models import CustomUser


class Command(BaseCommand):
    help = "Crea una reservacion de envio para probar el calendario del operador."

    def add_arguments(self, parser):
        parser.add_argument("--servicio-id", type=int)
        parser.add_argument("--cliente-email")
        parser.add_argument("--fecha-inicio")
        parser.add_argument("--fecha-fin")
        parser.add_argument("--origen")
        parser.add_argument("--destino")
        parser.add_argument("--estado", default="ACTIVO")
        parser.add_argument("--notas", default="")

    def handle(self, *args, **options):
        servicio = self._obtener_servicio(options.get("servicio_id"))
        cliente = self._obtener_cliente(options.get("cliente_email"))

        fecha_inicio = self._obtener_fecha(
            "Fecha inicio",
            options.get("fecha_inicio"),
            timezone.now() + timedelta(days=1, hours=1),
        )
        fecha_fin = self._obtener_fecha(
            "Fecha fin",
            options.get("fecha_fin"),
            fecha_inicio + timedelta(hours=2),
        )

        origen = options.get("origen") or input("Direccion origen: ").strip()
        destino = options.get("destino") or input("Direccion destino: ").strip()
        estado = (options.get("estado") or "ACTIVO").upper()
        notas = options.get("notas") or input("Notas (opcional): ").strip()

        if estado not in dict(Reservacion.ESTADO_CHOICES):
            estados = ", ".join(dict(Reservacion.ESTADO_CHOICES).keys())
            raise CommandError(f"Estado invalido. Usa uno de: {estados}")

        reservacion = Reservacion(
            servicio=servicio,
            cliente=cliente,
            fecha_inicio=fecha_inicio,
            fecha_fin=fecha_fin,
            direccion_origen=origen,
            direccion_destino=destino,
            estado=estado,
            notas=notas,
        )
        reservacion.full_clean()
        reservacion.save()

        self.stdout.write(self.style.SUCCESS("Reservacion creada correctamente."))
        self.stdout.write(f"ID: {reservacion.id}")
        self.stdout.write(f"Servicio: {servicio.nombre} ({servicio.operador.usuario.email})")
        self.stdout.write(f"Cliente: {cliente.email}")
        self.stdout.write(f"Inicio: {reservacion.fecha_inicio}")
        self.stdout.write(f"Fin: {reservacion.fecha_fin}")

    def _obtener_servicio(self, servicio_id):
        if servicio_id:
            try:
                return ServicioEnvio.objects.select_related("operador__usuario").get(id=servicio_id)
            except ServicioEnvio.DoesNotExist as exc:
                raise CommandError("No existe un servicio con ese ID.") from exc

        servicios = ServicioEnvio.objects.select_related("operador__usuario").order_by("id")
        if not servicios.exists():
            raise CommandError("No hay servicios de envio registrados.")

        self.stdout.write("Servicios disponibles:")
        for servicio in servicios:
            self.stdout.write(
                f"  {servicio.id}. {servicio.nombre} - {servicio.operador.usuario.email}"
            )

        valor = input("Servicio ID: ").strip()
        if not valor.isdigit():
            raise CommandError("El ID del servicio debe ser numerico.")

        return self._obtener_servicio(int(valor))

    def _obtener_cliente(self, cliente_email):
        if cliente_email:
            try:
                return CustomUser.objects.get(email=cliente_email, rol="CLIENTE")
            except CustomUser.DoesNotExist as exc:
                raise CommandError("No existe un cliente con ese correo.") from exc

        clientes = CustomUser.objects.filter(rol="CLIENTE").order_by("email")
        if not clientes.exists():
            raise CommandError("No hay usuarios cliente registrados.")

        self.stdout.write("Clientes disponibles:")
        for cliente in clientes:
            self.stdout.write(f"  {cliente.email} - {cliente.nombre} {cliente.apellido}")

        email = input("Email cliente: ").strip()
        return self._obtener_cliente(email)

    def _obtener_fecha(self, etiqueta, valor, default):
        ejemplo = timezone.localtime(default).strftime("%Y-%m-%d %H:%M")
        texto = valor or input(f"{etiqueta} [{ejemplo}]: ").strip() or ejemplo
        texto = texto.replace(" ", "T")
        fecha = parse_datetime(texto)

        if not fecha:
            raise CommandError(f"{etiqueta} invalida. Usa formato YYYY-MM-DD HH:MM.")

        if timezone.is_naive(fecha):
            fecha = timezone.make_aware(fecha, timezone.get_current_timezone())

        return fecha
