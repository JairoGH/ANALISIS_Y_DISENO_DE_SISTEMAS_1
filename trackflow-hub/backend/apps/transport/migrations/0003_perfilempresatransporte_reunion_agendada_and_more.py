from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('transport', '0002_perfilempresatransporte_and_more'),
    ]

    operations = [
        migrations.AddField(
            model_name='perfilempresatransporte',
            name='reunion_agendada',
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name='perfilempresatransporte',
            name='reunion_enlace',
            field=models.URLField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='perfilempresatransporte',
            name='reunion_fecha',
            field=models.DateField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name='perfilempresatransporte',
            name='reunion_hora',
            field=models.TimeField(blank=True, null=True),
        ),
    ]
