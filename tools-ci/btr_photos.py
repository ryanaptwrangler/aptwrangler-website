import io, os, urllib.request
from PIL import Image
W, H = 640, 480
RC = "https://resource.rentcafe.com/image/upload/q_auto,f_jpg,c_fill,w_1280,h_960,g_auto/s3/2/55533/"
SETS = {
 "s-01": [
  "https://oxenfreeprinceton.com/assets/images/cache/OXENFREE_PRINCETON_ATP6765-2-1b70e030543267799b746d5e3d9f4496.jpg",
  "https://oxenfreeprinceton.com/assets/images/cache/OXENFREE_PRINCETON_0525835-111-ff6cf83aadb2e40d60e8541619eae67c.jpg",
  "https://oxenfreeprinceton.com/assets/images/cache/OxenfreePrinceton_Architecture_Unit_Kitchen01-d1a1247127e1e280a63cdb6d3b5ddcdb.jpg",
  "https://oxenfreeprinceton.com/assets/images/cache/OXENFREE_PRINCETON_0525496-11-741c1f2bf117f74e616f9badaf49ea1b.jpg",
  "https://oxenfreeprinceton.com/assets/images/cache/OXENFREE_PRINCETON_0525250-11-a9b03b4aae89ee4cb0a9c4678e2e745e.jpg",
  "https://oxenfreeprinceton.com/assets/images/cache/OxenfreePrinceton_Architecture_Unit_Exterior021-6cf57be25d8eb5c80cbeb5715b613dd4.jpg"],
 "s-02": [
  "https://oxenfreerowlett.com/assets/images/cache/64-A11_IMG_10466-2-9f48c54d7aa116fb2b914742697da239.JPG",
  "https://oxenfreerowlett.com/assets/images/cache/37-A1_FPM_97161-42d09df7907853e90d3cb6040a172696.JPG",
  "https://oxenfreerowlett.com/assets/images/cache/41-A5_FPM_97791-ca66f41c0c9a2a0f15b76f86256a9ae3.JPG",
  "https://oxenfreerowlett.com/assets/images/cache/44-A8_FPM_98213-48ade223e49c29af53398c8324fb0146.JPG",
  "https://oxenfreerowlett.com/assets/images/cache/51-A16_FPM_99561-424f17efe5758b28f6e45d81734f56a6.JPG",
  "https://oxenfreerowlett.com/assets/images/cache/53-A18_FPM_9966-3e6a6e71a3b3fb222aaffb3190a07842.JPG"],
 "s-03": [RC + p for p in [
  "13-the%20grove%20at%20century%20farms-13.jpg",
  "151_villas_adamschildt%20-tt-006.jpg",
  "20-the%20grove%20at%20century%20farms-20.jpg",
  "17-the%20grove%20at%20century%20farms-17.jpg",
  "22-the%20grove%20at%20century%20farms-22(1).jpg",
  "16-the%20grove%20at%20century%20farms-16.jpg"]],
}
os.makedirs("images/btr", exist_ok=True)
for name, urls in SETS.items():
    strip = Image.new("RGB", (W * len(urls), H))
    for i, u in enumerate(urls):
        req = urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"})
        im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=60).read())).convert("RGB")
        s = max(W / im.width, H / im.height)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        l, t = (im.width - W) // 2, (im.height - H) // 2
        strip.paste(im.crop((l, t, l + W, t + H)), (i * W, 0))
    strip.save(f"images/btr/{name}.jpg", "JPEG", quality=72, optimize=True, progressive=True)
    print(name, "ok")
