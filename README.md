# Soul

Web stranica za likere Soul.

- `index.html`: početna
- `trgovina.html`: likeri, poklon kutija i česta pitanja
- `soul.css` i `soul.js`: izgled i kod za obje stranice
- `img/`: slike

Zaglavlje i podnožje su u obje `.html` datoteke, pa se izbornik mijenja na oba mjesta. Nakon promjene u `soul.css` ili `soul.js` povećajte broj u `?v=1` u obje datoteke da posjetitelji odmah dobiju novu verziju.

Okusi, cijene i recepti mijenjaju se u `soul.js`, u dijelu „Podaci".

## Kontakt obrazac

Poruke šalje Google skripta na e-mail računa na kojem je postavljena.

1. Prijavite se na Google račun koji treba primati poruke i na [script.google.com](https://script.google.com) otvorite **Novi projekt**.
2. Umjesto postojećeg koda zalijepite sve iz `apps-script/obrasci.gs` i spremite.
3. **Implementiraj > Nova implementacija > Web-aplikacija**. Izvrši kao: **Ja**. Pristup: **Svi**.
4. Odobrite pristup i kopirajte link koji završava na `/exec`.
5. U `soul.js` upišite ga u `const FORM_URL='';`.

Nakon promjene skripte: **Implementiraj > Upravljanje implementacijama > olovka > Nova verzija**. Link ostaje isti.

## Fotografije

Sve su s Unsplasha ([licenca](https://unsplash.com/license): besplatno, i za komercijalnu upotrebu i uz preradu). Etiketa Soul i boje likera dodane su naknadno.

| Slika | Izvor |
| --- | --- |
| Boca | [KikhsHzIO9o](https://unsplash.com/photos/KikhsHzIO9o) |
| Višnje | [JdaZu9gQ3dA](https://unsplash.com/photos/JdaZu9gQ3dA) |
| Orasi | [YcJ39Tdjls4](https://unsplash.com/photos/YcJ39Tdjls4) |
| Med | [yQzrDgU-KAI](https://unsplash.com/photos/yQzrDgU-KAI) |
| Limun | [Uk9YN7Gl3Zk](https://unsplash.com/photos/Uk9YN7Gl3Zk) |
| Smokve | [8__5OsRAgbU](https://unsplash.com/photos/8__5OsRAgbU) |
| Ružmarin | [Wl-z9lbwkSI](https://unsplash.com/photos/Wl-z9lbwkSI) |
| Višnja spritz | [BBeJirLmdrI](https://unsplash.com/photos/BBeJirLmdrI) |
| Orah old fashioned | [UkYoyy_7nJM](https://unsplash.com/photos/UkYoyy_7nJM) |
| Limun i marakuja | [VoexpA66i_w](https://unsplash.com/photos/VoexpA66i_w) |
