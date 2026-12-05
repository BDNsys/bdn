from django.db import models


PLATFORM_CHOICES = [
    ("facebook", "Facebook"),
    ("instagram", "Instagram"),
    ("linkedin", "LinkedIn"),
    ("twitter", "X (Twitter)"),
    ("tiktok", "TikTok"),
    ("youtube", "YouTube"),
    ("whatsapp", "WhatsApp"),
]


class SocialLink(models.Model):
    platform = models.CharField(max_length=30, choices=PLATFORM_CHOICES, unique=True)
    label = models.CharField(max_length=100, blank=True, default="")
    url = models.URLField(max_length=500)
    is_active = models.BooleanField(default=True)
    sort_order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["sort_order", "platform"]

    def __str__(self):
        return self.label or self.get_platform_display()


class SocialClick(models.Model):
    link = models.ForeignKey(SocialLink, on_delete=models.CASCADE, related_name="clicks")
    platform = models.CharField(max_length=30)
    page = models.CharField(max_length=500, blank=True, default="")
    referrer = models.CharField(max_length=500, blank=True, default="")
    user_agent = models.CharField(max_length=500, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.platform} click at {self.created_at:%Y-%m-%d %H:%M}"
