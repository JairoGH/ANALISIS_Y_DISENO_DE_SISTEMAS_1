# Generated manually for the promotions module.

from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Cupon",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("codigo", models.CharField(max_length=30, unique=True)),
                ("descuento", models.PositiveIntegerField()),
                ("fecha_inicio", models.DateField()),
                ("fecha_fin", models.DateField()),
                (
                    "tipo_emisor",
                    models.CharField(
                        choices=[("OPERADOR", "Operador logistico"), ("EMPRESA", "Empresa de transporte")],
                        max_length=20,
                    ),
                ),
                ("emisor_id", models.PositiveIntegerField()),
                ("descripcion", models.TextField(blank=True)),
                ("activo", models.BooleanField(default=True)),
                ("fecha_creacion", models.DateTimeField(auto_now_add=True)),
            ],
            options={
                "db_table": "cupones",
                "ordering": ["-fecha_creacion"],
            },
        ),
    ]
