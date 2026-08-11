from decimal import Decimal

from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
        ("operators", "0004_solicitudcambioperfiloperador_reservacion_and_more"),
    ]

    operations = [
        migrations.CreateModel(
            name="MetodoPago",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("tipo", models.CharField(choices=[("TARJETA", "Tarjeta"), ("WALLET", "Wallet"), ("TRANSFERENCIA", "Transferencia")], max_length=20)),
                ("nombre", models.CharField(max_length=120)),
                ("titular", models.CharField(blank=True, max_length=120, null=True)),
                ("numero_enmascarado", models.CharField(blank=True, max_length=24, null=True)),
                ("ultimos_cuatro", models.CharField(blank=True, max_length=4, null=True)),
                ("vencimiento", models.CharField(blank=True, max_length=7, null=True)),
                ("saldo", models.DecimalField(decimal_places=2, default=Decimal("1000.00"), max_digits=10)),
                ("activo", models.BooleanField(default=True)),
                ("fecha_creacion", models.DateTimeField(auto_now_add=True)),
                ("fecha_actualizacion", models.DateTimeField(auto_now=True)),
                ("cliente", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="metodos_pago", to=settings.AUTH_USER_MODEL)),
            ],
            options={
                "db_table": "metodos_pago",
                "ordering": ["-fecha_creacion"],
            },
        ),
        migrations.CreateModel(
            name="Pago",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("tipo", models.CharField(choices=[("CHECKOUT", "Checkout"), ("REEMBOLSO", "Reembolso")], default="CHECKOUT", max_length=20)),
                ("estado", models.CharField(choices=[("APROBADO", "Aprobado"), ("RECHAZADO", "Rechazado"), ("REEMBOLSADO", "Reembolsado")], max_length=20)),
                ("monto", models.DecimalField(decimal_places=2, max_digits=10)),
                ("descripcion", models.CharField(blank=True, max_length=255)),
                ("fecha_creacion", models.DateTimeField(auto_now_add=True)),
                ("cliente", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="pagos", to=settings.AUTH_USER_MODEL)),
                ("metodo_pago", models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="pagos", to="payments.metodopago")),
                ("reservacion", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="pagos", to="operators.reservacion")),
            ],
            options={
                "db_table": "pagos",
                "ordering": ["-fecha_creacion"],
            },
        ),
    ]
