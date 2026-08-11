from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("operators", "0004_solicitudcambioperfiloperador_reservacion_and_more"),
    ]

    operations = [
        migrations.AlterField(
            model_name="reservacion",
            name="estado",
            field=models.CharField(
                choices=[
                    ("PENDIENTE", "Pendiente"),
                    ("CONFIRMADO", "Confirmado"),
                    ("ACTIVO", "Activo"),
                    ("EN_TRANSITO", "En transito"),
                    ("ENTREGADO", "Entregado"),
                    ("CANCELADO", "Cancelado"),
                ],
                default="PENDIENTE",
                max_length=20,
            ),
        ),
    ]
