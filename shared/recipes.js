/* Recetas de serie. Fotos provisionales de Wikimedia Commons, con autor y licencia.
   Para cambiar una foto: pon otra dirección en "img" o usa "Editar receta" en la app. */
(function () {
  const C = 'https://commons.wikimedia.org/wiki/File:', U = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/';
  const r = (id, name, meal, tags, mins, kcal, p, c, f, img, by, lic, page, ing, steps) => ({ id, name, meal, tags, mins, kcal, p, c, f, img, by, lic, page: C + page, ing, steps });
  window.P.recipes = [
    r('oats', ['Avena con almendras y miel', 'Oats with almonds and honey'], 'breakfast', ['fast', 'veg', 'muscle'], 8, 430, 19, 58, 13, U + 'b/b6/Fruit_and_Honey_French_Oatmeal_2.jpg/500px-Fruit_and_Honey_French_Oatmeal_2.jpg', 'Bajinra', 'CC0', 'Fruit_and_Honey_French_Oatmeal_2.jpg',
      [['60 g de copos de avena', '250 ml de leche', '15 g de almendras laminadas', '1 cucharadita de miel', 'Fruta al gusto'], ['60 g rolled oats', '250 ml milk', '15 g flaked almonds', '1 tsp honey', 'Fruit to taste']], [['Cuece la avena con la leche 5 minutos a fuego suave.', 'Sirve con las almendras, la fruta y la miel.'], ['Simmer the oats in the milk for 5 minutes.', 'Top with the almonds, fruit and honey.']]),
    r('pancakes', ['Tortitas de avena, plátano y arándanos', 'Oat, banana and blueberry pancakes'], 'breakfast', ['veg', 'muscle'], 15, 460, 24, 62, 12, U + '5/51/American_Pancakes_with_banana_and_blueberries_-_Jonny%27s_Goring_Bar_%26_Kitchen_2026-01-29.jpg/500px-American_Pancakes_with_banana_and_blueberries_-_Jonny%27s_Goring_Bar_%26_Kitchen_2026-01-29.jpg', 'Andy Li', 'CC0', 'American_Pancakes_with_banana_and_blueberries_-_Jonny%27s_Goring_Bar_%26_Kitchen_2026-01-29.jpg',
      [['1 plátano maduro', '2 huevos', '50 g de avena molida', '80 g de queso fresco batido', 'Un puñado de arándanos'], ['1 ripe banana', '2 eggs', '50 g ground oats', '80 g quark', 'A handful of blueberries']], [['Tritura todo menos los arándanos.', 'Haz tortitas pequeñas en una sartén antiadherente, 2 minutos por lado.', 'Sirve con los arándanos.'], ['Blend everything except the blueberries.', 'Cook small pancakes in a non-stick pan, 2 minutes a side.', 'Serve with the blueberries.']]),
    r('yogurt', ['Yogur griego con granola y frutos rojos', 'Greek yoghurt with granola and berries'], 'snack', ['fast', 'veg', 'light'], 3, 290, 20, 32, 9, U + '6/69/1_Granola.jpg/500px-1_Granola.jpg', 'LironOmri12', 'CC0', '1_Granola.jpg',
      [['200 g de yogur griego natural', '30 g de granola', '100 g de frutos rojos'], ['200 g plain Greek yoghurt', '30 g granola', '100 g berries']], [['Pon el yogur en un bol y añade la granola y la fruta justo antes de comer.'], ['Spoon the yoghurt into a bowl and add the granola and fruit just before eating.']]),
    r('avocado', ['Tostada de aguacate y huevo', 'Avocado toast with egg'], 'breakfast', ['fast', 'veg'], 10, 390, 18, 31, 21, U + 'b/be/Skinny-Fried-Egg-and-Avocado-Toast_%2835944260285%29.jpg/500px-Skinny-Fried-Egg-and-Avocado-Toast_%2835944260285%29.jpg', 'Meg H', 'CC BY 2.0', 'Skinny-Fried-Egg-and-Avocado-Toast_(35944260285).jpg',
      [['2 rebanadas de pan integral', '½ aguacate', '2 huevos', 'Limón, sal y guindilla'], ['2 slices wholemeal bread', '½ avocado', '2 eggs', 'Lemon, salt and chilli flakes']], [['Tuesta el pan y machaca el aguacate con limón y sal.', 'Haz los huevos a la plancha con poco aceite.', 'Monta y termina con guindilla.'], ['Toast the bread and mash the avocado with lemon and salt.', 'Fry the eggs in very little oil.', 'Assemble and finish with chilli flakes.']]),
    r('chicken', ['Ensalada de pollo a la plancha', 'Grilled chicken salad'], 'lunch', ['light', 'muscle'], 20, 420, 46, 16, 18, U + '6/6d/2014-_Salad_Time%21.jpg/500px-2014-_Salad_Time%21.jpg', 'Brandon Nguyen', 'CC BY 2.0', '2014-_Salad_Time!.jpg',
      [['180 g de pechuga de pollo', 'Hojas verdes y tomates cherry', '30 g de queso', '2 cucharadas de salsa de yogur', '1 cucharada de aceite de oliva'], ['180 g chicken breast', 'Salad leaves and cherry tomatoes', '30 g cheese', '2 tbsp yoghurt dressing', '1 tbsp olive oil']], [['Haz el pollo a la plancha 5 o 6 minutos por lado y déjalo reposar 3.', 'Córtalo en tiras y sirve sobre la ensalada con la salsa aparte.'], ['Grill the chicken 5–6 minutes a side and rest it for 3.', 'Slice and serve over the salad with the dressing on the side.']]),
    r('lentils', ['Lentejas con verduras', 'Lentil and vegetable stew'], 'lunch', ['veg', 'light'], 35, 380, 22, 58, 6, U + 'e/e6/Amy%27s_lentil_vegetable_soup.jpg/500px-Amy%27s_lentil_vegetable_soup.jpg', 'Mx. Granger', 'CC0', 'Amy%27s_lentil_vegetable_soup.jpg',
      [['80 g de lentejas secas', '1 zanahoria, ½ cebolla y ½ pimiento', '1 tomate', 'Pimentón, comino y laurel', '1 cucharadita de aceite'], ['80 g dried lentils', '1 carrot, ½ onion and ½ pepper', '1 tomato', 'Paprika, cumin and a bay leaf', '1 tsp oil']], [['Sofríe la verdura picada 6 minutos.', 'Añade las especias, las lentejas y agua hasta cubrir dos dedos.', 'Cuece 25 minutos y ajusta de sal.'], ['Soften the chopped vegetables for 6 minutes.', 'Add the spices, lentils and water to cover by two fingers.', 'Simmer 25 minutes and season.']]),
    r('chili', ['Chili de ternera y alubias', 'Beef and bean chilli'], 'lunch', ['muscle'], 40, 560, 45, 48, 19, U + '5/50/Bowl_of_chili.jpg/500px-Bowl_of_chili.jpg', 'Carstor', 'CC BY-SA 2.5', 'Bowl_of_chili.jpg',
      [['150 g de ternera picada magra', '120 g de alubias rojas cocidas', '200 g de tomate triturado', '½ cebolla y 1 diente de ajo', 'Comino, pimentón y chile'], ['150 g lean beef mince', '120 g cooked kidney beans', '200 g chopped tomatoes', '½ onion and 1 garlic clove', 'Cumin, paprika and chilli']], [['Dora la carne y sácala.', 'Sofríe cebolla, ajo y especias.', 'Vuelve a poner la carne con el tomate y cuece 25 minutos; añade las alubias los últimos 10.'], ['Brown the mince and set aside.', 'Soften the onion, garlic and spices.', 'Return the mince with the tomatoes and simmer 25 minutes; add the beans for the last 10.']]),
    r('salmon', ['Salmón al horno con espárragos', 'Baked salmon with asparagus'], 'dinner', ['light', 'muscle'], 20, 440, 39, 8, 28, 'https://upload.wikimedia.org/wikipedia/commons/5/56/Herb_baked_salmon.jpg', 'Shark2025', 'CC BY-SA 4.0', 'Herb_baked_salmon.jpg',
      [['170 g de salmón', '200 g de espárragos verdes', 'Limón y eneldo', '1 cucharadita de aceite'], ['170 g salmon fillet', '200 g green asparagus', 'Lemon and dill', '1 tsp oil']], [['Horno a 200 °C.', 'Pon todo en una bandeja con el aceite, el limón y las hierbas.', 'Hornea 12 a 14 minutos.'], ['Heat the oven to 200 °C.', 'Lay everything on a tray with the oil, lemon and herbs.', 'Bake 12–14 minutes.']]),
    r('omelette', ['Tortilla de espinacas', 'Spinach omelette'], 'dinner', ['fast', 'veg', 'light'], 10, 320, 25, 5, 22, U + 'e/e0/2014-365-67_Special_Omelette_Randall_House_%2813005188685%29.jpg/500px-2014-365-67_Special_Omelette_Randall_House_%2813005188685%29.jpg', 'cogdogblog', 'CC BY 2.0', '2014-365-67_Special_Omelette_Randall_House_(13005188685).jpg',
      [['3 huevos', '80 g de espinacas', '30 g de queso fresco', '1 cucharadita de aceite'], ['3 eggs', '80 g spinach', '30 g soft cheese', '1 tsp oil']], [['Saltea las espinacas 1 minuto y resérvalas.', 'Cuaja los huevos batidos, rellena con espinacas y queso, y dobla.'], ['Wilt the spinach for 1 minute and set aside.', 'Set the beaten eggs, fill with spinach and cheese, and fold.']]),
    r('hummus', ['Hummus con garbanzos enteros', 'Hummus with whole chickpeas'], 'snack', ['fast', 'veg'], 10, 310, 12, 34, 14, U + 'b/b9/95873_jaffa_dish_of_hummus_PikiWiki_Israel.jpg/500px-95873_jaffa_dish_of_hummus_PikiWiki_Israel.jpg', 'israel zeller', 'CC BY 2.5', '95873_jaffa_dish_of_hummus_PikiWiki_Israel.jpg',
      [['150 g de garbanzos cocidos', '1 cucharada de tahini', 'Limón, ajo y comino', 'Verduras crudas para mojar'], ['150 g cooked chickpeas', '1 tbsp tahini', 'Lemon, garlic and cumin', 'Raw vegetables for dipping']], [['Guarda unos garbanzos y tritura el resto con lo demás y un chorrito de agua fría.', 'Sirve con los garbanzos enteros y las verduras.'], ['Keep a few chickpeas back and blend the rest with everything else and a splash of cold water.', 'Serve with the whole chickpeas and vegetables.']]),
    r('shake', ['Batido de frutos rojos, plátano y espinaca', 'Berry, banana and spinach smoothie'], 'snack', ['fast', 'veg', 'muscle'], 5, 340, 26, 48, 5, U + '2/29/Kid_friendly_green_smoothie_in_a_personalized_glass_with_spinach%2C_Greek_yogurt%2C_frozen_blueberries%2C_blackberries_and_strawberries_and_berries%2C_banana_in_a_glass_bowl_on_a_wood_table_%2816225943125%29.jpg/500px-thumbnail.jpg', 'Personal Creations', 'CC BY 2.0', 'Kid_friendly_green_smoothie_in_a_personalized_glass_with_spinach,_Greek_yogurt,_frozen_blueberries,_blackberries_and_strawberries_and_berries,_banana_in_a_glass_bowl_on_a_wood_table_(16225943125).jpg',
      [['150 g de frutos rojos congelados', '1 plátano', '200 g de yogur griego desnatado', 'Un puñado de espinacas', '100 ml de leche'], ['150 g frozen berries', '1 banana', '200 g fat-free Greek yoghurt', 'A handful of spinach', '100 ml milk']], [['Tritura todo un minuto y bébelo frío.'], ['Blend everything for a minute and drink cold.']])
  ];
})();

/* ================= ALIMENTOS =================
   Valores por 100 g de la parte comestible, redondeados a cifras habituales en tablas de composición. Son orientativos.
   id | es | en | grupo | kcal | proteína | hidratos | grasa | fibra | azúcares | sal | gramos de la ración | ración es | ración en | dibujo (forma color color2)
   Grupos: F fruta · V verdura · L legumbres · C cereales y pan · M carne · P pescado · H huevos y lácteos · N frutos secos · G aceites y salsas · D bebidas · S dulces y aperitivos · X platos */
(function () {
  const P = window.P;
  P.foodDB = `manzana|Manzana|Apple|F|52|.3|13.8|.2|2.4|10.4|0|150|1 mediana|1 medium|wedge c43 fbe9c0
platano|Plátano|Banana|F|89|1.1|22.8|.3|2.6|12.2|0|120|1 mediano|1 medium|disc f3dc8b fff3c4
naranja|Naranja|Orange|F|47|.9|11.8|.1|2.4|9.4|0|160|1 mediana|1 medium|disc f39a2c ffc56b
mandarina|Mandarina|Mandarin|F|53|.8|13.3|.3|1.8|10.6|0|80|1 pieza|1 piece|disc f08a24 ffb45c
pera|Pera|Pear|F|57|.4|15.2|.1|3.1|9.8|0|160|1 mediana|1 medium|wedge a9b84a f6efc8
fresa|Fresas|Strawberries|F|32|.7|7.7|.3|2|4.9|0|150|1 bol pequeño|1 small bowl|nut d8393b f28d80
arandano|Arándanos|Blueberries|F|57|.7|14.5|.3|2.4|10|0|80|1 puñado|1 handful|ball 4a5fa5 8795d0
frambuesa|Frambuesas|Raspberries|F|52|1.2|11.9|.7|6.5|4.4|0|80|1 puñado|1 handful|ball d1435f f090a0
frutosrojos|Frutos rojos congelados|Frozen berries|F|46|.9|10|.3|4|7|0|100|1 taza|1 cup|ball a03058 d77a96
uva|Uvas|Grapes|F|69|.7|18.1|.2|.9|15.5|0|120|1 racimo pequeño|1 small bunch|ball 8aa04a c4d488
kiwi|Kiwi|Kiwi|F|61|1.1|14.7|.5|3|9|0|75|1 pieza|1 piece|disc 7d9c36 d5e29a
pina|Piña|Pineapple|F|50|.5|13.1|.1|1.4|9.9|0|150|2 rodajas|2 slices|wedge e9b83a fbe28e
mango|Mango|Mango|F|60|.8|15|.4|1.6|13.7|0|150|½ mango|½ mango|cube f2a22f ffd07a
melon|Melón|Melon|F|34|.8|8.2|.2|.9|7.9|0|200|1 tajada|1 slice|wedge a8c66c f2e3b0
sandia|Sandía|Watermelon|F|30|.6|7.6|.2|.4|6.2|0|250|1 tajada|1 slice|wedge 3f8f4f ee6352
melocoton|Melocotón|Peach|F|39|.9|9.5|.3|1.5|8.4|0|150|1 mediano|1 medium|wedge ee8f4c ffd79a
cereza|Cerezas|Cherries|F|63|1.1|16|.2|2.1|12.8|0|100|1 puñado|1 handful|ball 9c1f36 d5606f
ciruela|Ciruela|Plum|F|46|.7|11.4|.3|1.4|9.9|0|70|1 pieza|1 piece|ball 6d3b78 b07fb8
higo|Higos|Figs|F|74|.8|19.2|.3|2.9|16.3|0|100|2 piezas|2 pieces|disc 6b4a72 e59a8a
granada|Granada|Pomegranate|F|83|1.7|18.7|1.2|4|13.7|0|100|½ granada|½ fruit|grain c42a4a ee8c98
limon|Limón|Lemon|F|29|1.1|9.3|.3|2.8|2.5|0|30|½ limón|½ lemon|disc efd23c fff3a4
datil|Dátiles|Dates|F|282|2.5|75|.4|8|63|0|25|3 piezas|3 pieces|nut 7a4526 b3784a
pasas|Pasas|Raisins|F|299|3.1|79|.5|3.7|59|0|30|1 puñado|1 handful|nut 5d3a33 8d6256
tomate|Tomate|Tomato|V|18|.9|3.9|.2|1.2|2.6|0|150|1 mediano|1 medium|disc dc4230 f79a83
cherry|Tomates cherry|Cherry tomatoes|V|20|1|4|.2|1.3|2.8|0|100|8 piezas|8 pieces|ball dd4431 f89480
lechuga|Lechuga|Lettuce|V|15|1.4|2.9|.2|1.3|.8|.07|80|1 plato|1 plate|leaf 7cb04a b6d77e
espinaca|Espinacas|Spinach|V|23|2.9|3.6|.4|2.2|.4|.2|80|2 puñados|2 handfuls|leaf 3e8246 7cb573
rucula|Rúcula|Rocket|V|25|2.6|3.7|.7|1.6|2|.07|40|1 puñado|1 handful|leaf 4f8f3f 95c06f
kale|Kale|Kale|V|35|2.9|4.4|1.5|4.1|1|.13|80|1 plato|1 plate|leaf 2f6b45 6ba375
pepino|Pepino|Cucumber|V|15|.7|3.6|.1|.5|1.7|0|100|½ pepino|½ cucumber|disc 5f9c4c dcefc0
zanahoria|Zanahoria|Carrot|V|41|.9|9.6|.2|2.8|4.7|.17|80|1 mediana|1 medium|disc ee7f2d ffb673
cebolla|Cebolla|Onion|V|40|1.1|9.3|.1|1.7|4.2|0|80|½ cebolla|½ onion|disc c9a3c8 f7ecf5
ajo|Ajo|Garlic|V|149|6.4|33|.5|2.1|1|.04|5|1 diente|1 clove|nut e9dfc8 fffaf0
pimiento|Pimiento rojo|Red pepper|V|31|1|6|.3|2.1|4.2|0|100|½ pimiento|½ pepper|stick d63a2b f58a73
pimientoverde|Pimiento verde|Green pepper|V|20|.9|4.6|.2|1.7|2.4|0|100|½ pimiento|½ pepper|stick 5c9c43 a4cf83
calabacin|Calabacín|Courgette|V|17|1.2|3.1|.3|1|2.5|0|150|½ calabacín|½ courgette|disc 6fa24b e9f2c4
berenjena|Berenjena|Aubergine|V|25|1|5.9|.2|3|3.5|0|150|½ berenjena|½ aubergine|disc 54315f e9dcc0
brocoli|Brócoli|Broccoli|V|34|2.8|6.6|.4|2.6|1.7|.08|150|1 plato|1 plate|tree 3f8a45 8fc07a
coliflor|Coliflor|Cauliflower|V|25|1.9|5|.3|2|1.9|.08|150|1 plato|1 plate|tree e8dfc3 cdd8a0
judiaverde|Judías verdes|Green beans|V|31|1.8|7|.2|3.4|3.3|0|150|1 plato|1 plate|stick 4f9248 93c67c
esparrago|Espárragos verdes|Green asparagus|V|20|2.2|3.9|.1|2.1|1.9|0|150|8 piezas|8 spears|stick 5d9a45 a9cf7f
champinon|Champiñones|Mushrooms|V|22|3.1|3.3|.3|1|2|0|100|1 taza|1 cup|disc c9b294 f3e9d8
calabaza|Calabaza|Pumpkin|V|26|1|6.5|.1|.5|2.8|0|200|1 plato|1 plate|cube ec8b2d ffba6b
remolacha|Remolacha cocida|Cooked beetroot|V|44|1.7|10|.2|2|8|.19|100|1 pieza|1 piece|disc 8c1f4b c4567f
maiz|Maíz dulce|Sweetcorn|V|86|3.2|19|1.2|2.7|6.3|.4|80|4 cucharadas|4 tbsp|grain f0c331 ffe48a
guisante|Guisantes|Peas|V|81|5.4|14.5|.4|5.7|5.7|0|100|1 taza|1 cup|ball 5fa544 a3d582
patata|Patata cocida|Boiled potato|V|87|1.9|20|.1|1.8|.9|0|200|1 grande|1 large|cube e8c874 fae6ae
boniato|Boniato asado|Roast sweet potato|V|90|2|20.7|.2|3.3|6.5|.09|200|1 mediano|1 medium|cube e5803a ffb67d
edamame|Edamame|Edamame|V|121|11.9|8.9|5.2|5.2|2.2|0|100|1 bol|1 bowl|nut 6eac4d b2dc8c
aceituna|Aceitunas|Olives|V|145|1|3.8|15.3|3.3|.5|3.9|30|8 piezas|8 pieces|ball 7a8a3c b7c276
gazpacho|Gazpacho|Gazpacho|V|46|.9|4.2|2.8|1|3|.6|250|1 vaso|1 glass|cup d9502f f2937a
verduras|Verduras salteadas|Stir-fried vegetables|V|60|2|7|2.8|3|4|.3|200|1 plato|1 plate|stick 6fa04a e07b39
cremaverdura|Crema de verduras|Vegetable soup|V|40|1.2|5|1.8|1.3|2.2|.6|250|1 plato|1 bowl|blob d99a3c f3cf86
aguacate|Aguacate|Avocado|V|160|2|8.5|14.7|6.7|.7|.02|70|½ aguacate|½ avocado|avo 5d8a3a d8e08e
lenteja|Lentejas cocidas|Cooked lentils|L|116|9|20.1|.4|7.9|1.8|0|200|1 plato|1 plate|grain 8a5a33 b98554
lentejaseca|Lentejas secas|Dried lentils|L|352|24.6|63.4|1.1|10.7|2|.02|70|1 ración|1 serving|grain 8a5a33 b98554
garbanzo|Garbanzos cocidos|Cooked chickpeas|L|164|8.9|27.4|2.6|7.6|4.8|.02|180|1 plato|1 plate|ball dcb062 f5dca2
alubia|Alubias blancas cocidas|Cooked white beans|L|139|9.7|25|.4|6.3|.3|.01|180|1 plato|1 plate|nut efe3c8 fffaf0
alubiaroja|Alubias rojas cocidas|Cooked kidney beans|L|127|8.7|22.8|.5|6.4|.3|.01|150|1 plato|1 plate|nut 7c2a2c b0595a
alubianegra|Alubias negras cocidas|Cooked black beans|L|132|8.9|23.7|.5|8.7|.3|0|150|1 plato|1 plate|nut 3a2c38 6f5b6c
hummus|Hummus|Hummus|L|237|7.4|15|17|5.5|.6|1|50|2 cucharadas|2 tbsp|blob dfc08a f5e2bb
tofu|Tofu firme|Firm tofu|L|130|13.5|2.8|7.6|1.5|.6|.02|125|½ bloque|½ block|cube f0e6cf fffaf0
tempeh|Tempeh|Tempeh|L|192|20.3|7.6|10.8|5|0|.02|100|½ bloque|½ block|cube cfa873 ecd3a6
sojatex|Soja texturizada|Textured soy|L|345|50|30|1.2|15|7|.02|30|1 ración seca|1 dry serving|nut c49a63 e5c79a
arroz|Arroz blanco cocido|Cooked white rice|C|130|2.7|28.2|.3|.4|.1|0|180|1 plato|1 plate|grain f6f0e2 ffffff
arrozint|Arroz integral cocido|Cooked brown rice|C|123|2.7|25.6|1|1.6|.2|0|180|1 plato|1 plate|grain d9ba86 f2dfba
quinoa|Quinoa cocida|Cooked quinoa|C|120|4.4|21.3|1.9|2.8|.9|.02|180|1 plato|1 plate|grain e8d3a4 fbf0d2
cuscus|Cuscús cocido|Cooked couscous|C|112|3.8|23.2|.2|1.4|.1|.01|180|1 plato|1 plate|grain eccd84 fbecc0
pasta|Pasta cocida|Cooked pasta|C|158|5.8|30.9|.9|1.8|.6|0|200|1 plato|1 plate|strand eccb74 f9e6ae
pastaint|Pasta integral cocida|Cooked wholewheat pasta|C|149|6|30|1.7|3.9|.8|0|200|1 plato|1 plate|strand c1935a e2bf8c
noqui|Ñoquis cocidos|Cooked gnocchi|C|150|4|32|.6|2|.6|.8|200|1 plato|1 plate|nut f0dba4 fff4d4
fideo|Fideos de arroz cocidos|Cooked rice noodles|C|108|1.8|24|.2|1|0|.03|180|1 plato|1 plate|strand efe9da ffffff
avena|Copos de avena|Rolled oats|C|379|13.2|67.7|6.5|10.1|1|0|50|5 cucharadas|5 tbsp|grain e0c492 f7e7c6
granola|Granola|Granola|C|455|10|61|18|7|20|.2|40|4 cucharadas|4 tbsp|grain c08544 e8bd7c
muesli|Muesli sin azúcar|Unsweetened muesli|C|365|10.5|62|7|8.5|13|.05|50|5 cucharadas|5 tbsp|grain cfa566 efd6a4
cornflakes|Copos de maíz|Cornflakes|C|378|7|84|.9|3|8|1.1|30|1 bol|1 bowl|nut e8a83a fbd581
panint|Pan integral|Wholemeal bread|C|247|12|41|3.4|6.8|5|1.1|60|2 rebanadas|2 slices|bread a8743c e2ba83
pan|Pan blanco|White bread|C|265|8.9|49|3|2.7|4|1.2|60|2 rebanadas|2 slices|bread c98f4b f6e2b9
barra|Pan de barra|Baguette|C|272|9.5|55|1.5|3|2.5|1.4|60|1 trozo|1 piece|bread bf7f38 f5dfb0
pancenteno|Pan de centeno|Rye bread|C|250|8.5|48|3|6|4|1.2|60|2 rebanadas|2 slices|bread 75492a b98a5c
pita|Pan de pita|Pita bread|C|275|9|55|1.2|2.4|1.5|1.2|60|1 pieza|1 piece|bread cf9d5e f4ddb0
tortillatrigo|Tortilla de trigo|Flour tortilla|C|300|8|50|7.5|3|3|1.2|60|1 grande|1 large|disc dba867 f7e6c0
tortillamaiz|Tortillas de maíz|Corn tortillas|C|218|5.7|44.6|2.9|6.3|.9|.1|50|2 piezas|2 pieces|disc dfb04d f7dc92
tostada|Pan tostado|Crispbread|C|390|11|74|5|5|6|1.3|20|2 piezas|2 pieces|bread b87a35 eac088
tortitaarroz|Tortitas de arroz|Rice cakes|C|385|8|81|3|3.5|.5|.3|16|2 piezas|2 pieces|disc e9dcc0 fffaf0
harina|Harina de trigo|Wheat flour|C|364|10.3|76|1|2.7|.3|0|30|3 cucharadas|3 tbsp|blob f1e8d6 ffffff
pollo|Pechuga de pollo|Chicken breast|M|165|31|0|3.6|0|0|.19|150|1 pechuga|1 breast|slab dfa45c f6d5a0
muslo|Muslo de pollo asado|Roast chicken thigh|M|209|26|0|10.9|0|0|.22|130|1 muslo|1 thigh|slab c47a37 eeb374
pavo|Pechuga de pavo|Turkey breast|M|135|29|0|1.6|0|0|.17|150|1 filete|1 fillet|slab e4b98a f8dfc0
fiambrepavo|Fiambre de pavo|Turkey slices|M|105|18|2.5|2.2|0|1|2|50|3 lonchas|3 slices|slab efb7a2 fbd9cc
ternera|Ternera magra|Lean beef|M|187|27|0|8.5|0|0|.16|150|1 filete|1 steak|slab 8c4a35 c27a5c
picada|Carne picada magra|Lean mince|M|176|20|0|10|0|0|.17|150|1 ración|1 serving|nut 8a4e36 b97b5d
hamburguesa|Hamburguesa de ternera|Beef burger|M|240|22|2|16|0|.5|1|120|1 pieza|1 patty|disc 7a4030 a76a50
cerdo|Lomo de cerdo|Pork loin|M|190|28|0|8|0|0|.15|130|2 filetes|2 fillets|slab d79a7a f3c9b0
jamon|Jamón serrano|Cured ham|M|241|31|.3|12.8|0|.1|4.8|40|3 lonchas|3 slices|slab b5404a e58c8c
jamoncocido|Jamón cocido|Cooked ham|M|110|18.5|1.2|3.6|0|1|2.1|50|2 lonchas|2 slices|slab ef9f9c fccfca
chorizo|Chorizo|Chorizo|M|455|24|2|39|0|1|3.5|30|4 rodajas|4 slices|disc b8321f e2795c
bacon|Beicon|Bacon|M|400|25|1|33|0|.5|3.5|30|2 lonchas|2 rashers|slab a8443a efb0a0
salmon|Salmón|Salmon|P|206|22|0|12.4|0|0|.15|150|1 lomo|1 fillet|slab f08a5d ffc4a0
atun|Atún al natural|Tuna in water|P|116|26|0|1|0|0|1|60|1 lata|1 tin|nut c99a86 ecccbc
atunaceite|Atún en aceite escurrido|Tuna in oil, drained|P|190|26|0|9.5|0|0|1|52|1 lata|1 tin|nut bd8a70 e6bfa9
merluza|Merluza|Hake|P|86|17|0|1.9|0|0|.25|180|1 lomo|1 fillet|slab ece3d6 ffffff
bacalao|Bacalao fresco|Cod|P|82|18|0|.7|0|0|.17|180|1 lomo|1 fillet|slab efe8da ffffff
sardina|Sardinas|Sardines|P|208|24.6|0|11.5|0|0|.8|100|1 lata|1 tin|slab 7d8c9c c3ced8
caballa|Caballa|Mackerel|P|205|19|0|13.9|0|0|.25|120|1 pieza|1 piece|slab 5d7d92 b9ccd8
gamba|Gambas|Prawns|P|99|24|.2|.3|0|0|.6|120|10 piezas|10 pieces|shrimp f08f6a ffc9ae
calamar|Calamar|Squid|P|92|15.6|3.1|1.4|0|0|.1|150|1 ración|1 serving|disc ead9d6 fffafa
mejillon|Mejillones|Mussels|P|110|17|4.5|2.7|0|0|.9|100|12 piezas|12 pieces|nut e58b34 ffd08a
pulpo|Pulpo cocido|Cooked octopus|P|140|25|3|2|0|0|.7|120|1 ración|1 serving|disc a85468 f3dfe2
surimi|Palitos de surimi|Surimi sticks|P|99|8|15|.9|.5|5|1.7|60|4 palitos|4 sticks|stick ef7056 fff1ec
huevo|Huevo|Egg|H|143|12.6|.7|9.5|0|.4|.36|60|1 huevo L|1 large egg|egg fffaf0 f6b32c
clara|Clara de huevo|Egg white|H|52|10.9|.7|.2|0|.7|.42|100|3 claras|3 whites|blob f7f2e6 ffffff
leche|Leche semidesnatada|Semi-skimmed milk|H|46|3.3|4.8|1.6|0|4.8|.1|250|1 vaso|1 glass|cup f4efe4 ffffff
lecheent|Leche entera|Whole milk|H|62|3.2|4.7|3.5|0|4.7|.1|250|1 vaso|1 glass|cup f7efdc ffffff
bebidaavena|Bebida de avena|Oat drink|H|45|1|7|1.3|.8|4|.1|250|1 vaso|1 glass|cup ead7b4 f7ecd6
bebidasoja|Bebida de soja|Soya drink|H|39|3.3|2|1.9|.6|1.5|.1|250|1 vaso|1 glass|cup eee2c4 faf4e4
yogur|Yogur natural|Plain yoghurt|H|61|3.5|4.7|3.3|0|4.7|.12|125|1 unidad|1 pot|blob f7f3ea ffffff
griego|Yogur griego|Greek yoghurt|H|115|6|4|8.5|0|4|.1|125|1 unidad|1 pot|blob f9f4e8 ffffff
griego0|Yogur griego desnatado|Fat-free Greek yoghurt|H|57|10|3.6|.2|0|3.3|.1|170|1 unidad|1 pot|blob f8f5ee ffffff
skyr|Skyr|Skyr|H|63|11|4|.2|0|4|.1|150|1 unidad|1 pot|blob f8f5ee ffffff
kefir|Kéfir|Kefir|H|60|3.3|4.5|3.2|0|4.5|.1|200|1 vaso|1 glass|cup f6f1e6 ffffff
batido|Queso fresco batido 0 %|Quark|H|46|8|3.5|.1|0|3.5|.1|150|1 bol pequeño|1 small bowl|blob f8f5ee ffffff
quesofresco|Queso fresco|Fresh cheese|H|174|12|3.5|12.5|0|3.5|.7|60|2 rodajas|2 slices|cube faf6ea ffffff
requeson|Requesón|Cottage cheese|H|98|11|3.4|4.3|0|2.7|.9|100|½ tarrina|½ tub|blob f7f1e2 ffffff
mozzarella|Mozzarella|Mozzarella|H|250|18|2|19|0|1|.6|60|½ bola|½ ball|disc f6f0e0 ffffff
feta|Queso feta|Feta|H|264|14.2|4|21.3|0|4|2.8|40|1 trozo|1 piece|cube fbf7ee ffffff
curado|Queso curado|Mature cheese|H|400|25|1|33|0|.5|1.8|30|1 cuña|1 wedge|wedge e0a83c fbdc8c
parmesano|Parmesano|Parmesan|H|402|36|3.2|28|0|.8|1.6|15|2 cucharadas|2 tbsp|cube ecc873 fbe8b4
quesountar|Queso de untar|Cream cheese|H|240|5.5|4|23|0|4|.8|30|1 cucharada|1 tbsp|blob f8f2e4 ffffff
whey|Proteína de suero|Whey protein|H|380|78|7|6|0|6|.5|30|1 cacito|1 scoop|blob e9d5b0 f8ecd4
almendra|Almendras|Almonds|N|579|21.2|21.6|49.9|12.5|4.4|0|25|20 piezas|20 pieces|nut a9713f e0b27e
nuez|Nueces|Walnuts|N|654|15.2|13.7|65.2|6.7|2.6|0|25|5 piezas|5 pieces|nut b28450 e2c092
avellana|Avellanas|Hazelnuts|N|628|15|16.7|60.8|9.7|4.3|0|25|18 piezas|18 pieces|ball b0743d e4b780
cacahuete|Cacahuetes|Peanuts|N|567|25.8|16.1|49.2|8.5|4.7|.02|25|1 puñado|1 handful|nut cf9a57 efcb95
anacardo|Anacardos|Cashews|N|553|18.2|30.2|43.9|3.3|5.9|.03|25|1 puñado|1 handful|nut e6cd9f fbeed0
pistacho|Pistachos|Pistachios|N|560|20.2|27.2|45.3|10.6|7.7|0|25|1 puñado|1 handful|nut 8fa650 d5dd98
cremacacahuete|Crema de cacahuete|Peanut butter|N|598|24|20|50|6|7|.05|20|1 cucharada|1 tbsp|blob bf8443 e6b57a
chia|Semillas de chía|Chia seeds|N|486|16.5|42.1|30.7|34.4|0|.04|15|1 cucharada|1 tbsp|grain 4b4650 8f8894
lino|Semillas de lino|Flax seeds|N|534|18.3|28.9|42.2|27.3|1.6|.08|10|1 cucharada|1 tbsp|grain 8a5327 b98052
girasol|Pipas de girasol|Sunflower seeds|N|584|20.8|20|51.5|8.6|2.6|.02|25|1 puñado|1 handful|nut 8d8a80 dad6ca
semcalabaza|Semillas de calabaza|Pumpkin seeds|N|559|30.2|10.7|49|6|1.4|.02|20|2 cucharadas|2 tbsp|nut 6f8a4a acc484
tahini|Tahini|Tahini|N|595|17|21|54|9.3|.5|.1|15|1 cucharada|1 tbsp|blob d9b985 f3e0bd
aceite|Aceite de oliva|Olive oil|G|884|0|0|100|0|0|0|10|1 cucharada|1 tbsp|drop c9b32f f0e08a
mantequilla|Mantequilla|Butter|G|717|.9|.1|81|0|.1|.02|10|1 nuez|1 knob|cube f3d873 fdf0b8
mayonesa|Mayonesa|Mayonnaise|G|680|1|1.5|75|0|1.3|1.3|15|1 cucharada|1 tbsp|blob f3e4b0 fdf6d8
ketchup|Kétchup|Ketchup|G|110|1.2|25|.2|.6|22|2.2|15|1 cucharada|1 tbsp|blob c4321f e9705c
mostaza|Mostaza|Mustard|G|66|4.4|5|4|3.3|.9|2.8|10|1 cucharadita|1 tsp|blob d6a522 f2cf66
tomatefrito|Tomate frito|Fried tomato sauce|G|75|1.3|8|4|1.5|6|1|60|3 cucharadas|3 tbsp|blob d04a28 ef8d6b
tomatetrit|Tomate triturado|Chopped tomatoes|G|24|1.2|4|.2|1.2|3.5|.1|150|1 taza|1 cup|blob d6432a f28468
pesto|Pesto|Pesto|G|450|5|5|45|1.5|3|2|20|1 cucharada|1 tbsp|blob 5b8436 a2be6c
salsasoja|Salsa de soja|Soy sauce|G|53|8|4.9|.6|.8|.4|14|10|1 cucharada|1 tbsp|drop 4a2a1c 80543c
guacamole|Guacamole|Guacamole|G|155|1.9|7|13.5|5|1|.8|50|2 cucharadas|2 tbsp|blob 84a645 c4d684
lechecoco|Leche de coco|Coconut milk|G|190|1.8|3.5|19|0|2.5|.04|100|½ taza|½ cup|blob f6f1e8 ffffff
agua|Agua|Water|D|0|0|0|0|0|0|0|250|1 vaso|1 glass|cup 9cc9ea d6ecfa
cafe|Café solo|Black coffee|D|2|.1|0|0|0|0|0|60|1 taza|1 cup|cup 4a2c1c 85604a
cafeleche|Café con leche|Coffee with milk|D|35|2.3|3.4|1.2|0|3.4|.08|200|1 taza|1 cup|cup b98a5c e3c19b
te|Té o infusión|Tea|D|1|0|.2|0|0|0|0|250|1 taza|1 cup|cup b5692c e3a266
zumonaranja|Zumo de naranja|Orange juice|D|45|.7|10.4|.2|.2|8.4|0|200|1 vaso|1 glass|cup f39f2f ffcb7a
refresco|Refresco de cola|Cola|D|42|0|10.6|0|0|10.6|.02|330|1 lata|1 can|cup 4b2519 7c4a3a
refrescozero|Refresco sin azúcar|Diet soft drink|D|1|0|0|0|0|0|.02|330|1 lata|1 can|cup 39323b 6f6672
isotonica|Bebida isotónica|Sports drink|D|26|0|6.4|0|0|6|.1|500|1 botella|1 bottle|cup 6fb7d8 bfe2f2
cerveza|Cerveza|Beer|D|43|.5|3.6|0|0|0|.01|330|1 tercio|1 bottle|cup e2a52e fff1c8
cervezasin|Cerveza sin alcohol|Alcohol-free beer|D|22|.3|4.8|0|0|1.5|.01|330|1 tercio|1 bottle|cup e8bb55 fff4d6
vino|Vino tinto|Red wine|D|85|.1|2.6|0|0|.6|.01|125|1 copa|1 glass|cup 7a1f38 b45a70
cacao|Cacao puro|Cocoa powder|D|350|20|14|21|30|1|.05|10|1 cucharada|1 tbsp|blob 5e3524 95644c
chocnegro|Chocolate negro 85 %|Dark chocolate 85%|S|600|10|22|49|12|14|.03|20|2 onzas|2 squares|cube 3f241a 6f4736
chocleche|Chocolate con leche|Milk chocolate|S|535|7.7|59|30|2.4|52|.2|20|2 onzas|2 squares|cube 7a4a2c ad7b56
galleta|Galletas tipo maría|Plain biscuits|S|440|7|75|12|2.5|22|.8|25|4 galletas|4 biscuits|disc d8a052 f5cf8e
croissant|Cruasán|Croissant|S|406|8.2|45.8|21|2.6|11|1|60|1 pieza|1 piece|avo b9742c eeb865
magdalena|Magdalena|Muffin|S|400|6|50|20|1.5|26|.6|45|1 pieza|1 piece|disc c98a3c f3cb85
helado|Helado de vainilla|Vanilla ice cream|S|207|3.5|23.6|11|.7|21|.2|70|1 bola|1 scoop|blob f5e4b2 fffaf0
miel|Miel|Honey|S|304|.3|82.4|0|.2|82|0|10|1 cucharadita|1 tsp|drop e0961f fbd070
azucar|Azúcar|Sugar|S|400|0|100|0|0|100|0|5|1 cucharadita|1 tsp|cube f6f3ec ffffff
mermelada|Mermelada|Jam|S|250|.4|62|.1|1|58|.03|15|1 cucharada|1 tbsp|blob b8324a e67a8a
chips|Patatas fritas de bolsa|Crisps|S|536|6.6|53|34|4.4|.4|1.3|30|1 bolsa pequeña|1 small bag|disc e9b545 fbe09a
palomitas|Palomitas|Popcorn|S|387|13|78|4.5|14.5|.9|.02|25|1 bol|1 bowl|ball f5e6bc fffdf4
barrita|Barrita de proteína|Protein bar|S|360|33|33|11|7|4|.6|55|1 barrita|1 bar|cube 6a4330 a97c5e
crackers|Galletas saladas|Crackers|S|460|9|66|17|3|4|2|25|6 piezas|6 pieces|cube e4b768 fbe2ac
tortillapatata|Tortilla de patatas|Spanish potato omelette|X|195|6.3|13|13|1.4|1.2|.9|150|1 pincho grande|1 large slice|wedge dfa23a fbd982
paella|Paella mixta|Mixed paella|X|156|8|20|4.8|1|1|.8|300|1 plato|1 plate|grain e7a92f f9d36e
pizza|Pizza margarita|Pizza margherita|X|250|11|31|9|2.2|3.5|1.3|200|½ pizza|½ pizza|wedge d9963c f0604a
bolonesa|Pasta boloñesa|Pasta bolognese|X|145|8|17|4.8|1.7|2.5|.6|350|1 plato|1 plate|strand eac66e c04a2c
sushi|Sushi variado|Mixed sushi|X|150|6.5|26|2.2|.8|4.5|1|200|8 piezas|8 pieces|disc 2c3a3a fdfaf2
kebab|Kebab de pollo|Chicken kebab|X|190|11|19|7.5|1.7|2|1.2|350|1 unidad|1 unit|slab c98343 9dbb5e
hamburgcompl|Hamburguesa completa|Burger with bun|X|255|13|22|12.5|1.5|4.5|1.1|220|1 unidad|1 unit|disc c9893f 7a4030
patatasfritas|Patatas fritas|Chips|X|290|3.4|36|14.5|3.5|.4|.5|130|1 ración|1 serving|stick edb93f fde39b
ensalada|Ensalada mixta aliñada|Dressed mixed salad|X|75|1.5|4|6|1.5|2.5|.4|200|1 plato|1 plate|leaf 6fa844 e46a4a
sopapollo|Sopa de pollo con fideos|Chicken noodle soup|X|45|3|5|1.3|.5|.6|.7|300|1 plato|1 bowl|strand f0d48c d98f3f
croqueta|Croquetas|Croquettes|X|230|7|22|12.5|1.3|2.5|1.1|100|4 piezas|4 pieces|nut c98436 f2be72
empanada|Empanada de atún|Tuna pie|X|290|9|30|15|1.8|3|1.2|130|1 trozo|1 slice|wedge cc8d3d f4cd8c`.split('\n').map(l => { const a = l.trim().split('|'), n = i => +a[i]; return { id: a[0], n: [a[1], a[2]], g: a[3], kcal: n(4), p: n(5), c: n(6), f: n(7), fib: n(8), sug: n(9), salt: n(10), r: n(11), u: [a[12], a[13]], d: a[14].split(' ') }; });
  /* grasa saturada por 100 g, valores redondeados; en el resto se estima un 20 % de la grasa */
  'aceituna:2.3 gazpacho:.4 aguacate:2.1 hummus:2.3 tofu:1.1 tempeh:2.2 avena:1.2 granola:4 muesli:1.2 tortillatrigo:2.8 tostada:.8 pollo:1 muslo:3 pavo:.4 fiambrepavo:.7 ternera:3.3 picada:4 hamburguesa:6.4 cerdo:2.8 jamon:4.6 jamoncocido:1.2 chorizo:14.5 bacon:11.5 salmon:2.5 atunaceite:1.5 sardina:2.7 caballa:3.3 huevo:3.1 leche:1 lecheent:2.2 yogur:2.1 griego:5.5 kefir:2 quesofresco:8 requeson:2.6 mozzarella:12 feta:14.9 curado:21 parmesano:18.5 quesountar:14 whey:3 almendra:3.8 nuez:6.1 avellana:4.5 cacahuete:6.8 anacardo:7.8 pistacho:5.6 cremacacahuete:10 chia:3.3 lino:3.7 girasol:4.5 semcalabaza:8.7 tahini:7.5 aceite:14 mantequilla:51 mayonesa:6 mostaza:.2 tomatefrito:.6 pesto:7 guacamole:2 lechecoco:17 cafeleche:.7 cacao:12.5 chocnegro:28 chocleche:18 galleta:5.5 croissant:11.7 magdalena:3 helado:6.8 chips:3.5 palomitas:.6 barrita:4 crackers:3 tortillapatata:2.4 pizza:4.3 bolonesa:1.6 kebab:2.5 hamburgcompl:4.8 patatasfritas:2.3 croqueta:3 empanada:4'.split(' ').forEach(x => { const [i, v] = x.split(':'); P.foodDB.find(f => f.id === i).sat = +v; }); P.foodDB.forEach(f => { if (f.sat === undefined) f.sat = Math.round(f.f * 2) / 10; });
  const by = {}; P.foodDB.forEach(x => (by[x.id] = x)); P.foodBy = by;

  /* ingredientes en gramos de las recetas de serie: de aquí salen el dibujo, la fibra y la lista de la compra */
  const fx = { oats: [['avena', 60], ['leche', 250], ['almendra', 15], ['miel', 7], ['fresa', 60]], pancakes: [['platano', 110], ['huevo', 120], ['avena', 50], ['batido', 80], ['arandano', 40]], yogurt: [['griego0', 200], ['granola', 30], ['frutosrojos', 100]], avocado: [['panint', 60], ['aguacate', 70], ['huevo', 120], ['limon', 10]], chicken: [['pollo', 180], ['lechuga', 90], ['cherry', 100], ['quesofresco', 30], ['yogur', 30], ['aceite', 10]], lentils: [['lentejaseca', 80], ['zanahoria', 80], ['cebolla', 60], ['pimiento', 60], ['tomate', 100], ['aceite', 5]], chili: [['picada', 150], ['alubiaroja', 120], ['tomatetrit', 200], ['cebolla', 60], ['ajo', 5]], salmon: [['salmon', 170], ['esparrago', 200], ['limon', 20], ['aceite', 5]], omelette: [['huevo', 180], ['espinaca', 80], ['quesofresco', 30], ['aceite', 5]], hummus: [['garbanzo', 150], ['tahini', 15], ['limon', 15], ['zanahoria', 80], ['pepino', 80]], shake: [['frutosrojos', 150], ['platano', 110], ['griego0', 200], ['espinaca', 30], ['leche', 100]] }, look = { oats: 'bowl', pancakes: 'plate', yogurt: 'bowl', avocado: 'toast', lentils: 'bowl', chili: 'bowl', hummus: 'bowl', shake: 'glass' };
  P.recipes.forEach(r => { r.fx = fx[r.id]; r.look = look[r.id] || 'plate'; });

  /* recetas propias: los macros se calculan con los gramos de cada ingrediente (una ración) */
  const q = (id, es, en, meal, tags, mins, lk, fx, ex, se, si) => {
    const s = k => fx.reduce((a, [f, g]) => a + (by[f][k] * g) / 100, 0), li = i => [...fx.map(([f, g]) => `${g} ${/^(leche|bebida|kefir|lechecoco)/.test(f) ? 'ml' : 'g'} ${i ? '' : 'de '}${by[f].n[i].toLowerCase()}`), ...(ex[i] ? [ex[i]] : [])];
    P.recipes.push({ id, name: [es, en], meal, tags, mins, kcal: Math.round(s('kcal')), p: Math.round(s('p')), c: Math.round(s('c')), f: Math.round(s('f')), look: lk, fx, ing: [li(0), li(1)], steps: [se, si] });
  };
  q('nocturna', 'Avena de la noche anterior con manzana', 'Overnight oats with apple', 'breakfast', ['fast', 'veg'], 5, 'bowl', [['avena', 50], ['yogur', 125], ['leche', 100], ['manzana', 100], ['nuez', 12], ['chia', 8]], ['Canela', 'Cinnamon'],
    ['Mezcla la avena, el yogur, la leche y la chía en un tarro.', 'Déjalo tapado en la nevera toda la noche.', 'Por la mañana añade la manzana en dados, las nueces y canela.'], ['Stir the oats, yoghurt, milk and chia together in a jar.', 'Cover and leave in the fridge overnight.', 'In the morning add diced apple, walnuts and cinnamon.']);
  q('revuelto', 'Revuelto de champiñones con tostada', 'Mushroom scramble on toast', 'breakfast', ['fast', 'veg', 'muscle'], 10, 'plate', [['huevo', 120], ['clara', 70], ['champinon', 100], ['panint', 60], ['cherry', 60], ['aceite', 5]], ['Sal, pimienta y cebollino', 'Salt, pepper and chives'],
    ['Dora los champiñones laminados en el aceite 4 minutos, sin moverlos mucho.', 'Baja el fuego, añade los huevos batidos con las claras y remueve 2 minutos hasta que cuajen.', 'Sirve con el pan tostado y los tomates.'], ['Brown the sliced mushrooms in the oil for 4 minutes without stirring much.', 'Lower the heat, add the eggs beaten with the whites and stir for 2 minutes until just set.', 'Serve with the toast and tomatoes.']);
  q('tomatepan', 'Pan con tomate, jamón y fruta', 'Tomato bread with ham and fruit', 'breakfast', ['fast'], 5, 'toast', [['barra', 80], ['tomate', 80], ['jamon', 35], ['aceite', 8], ['naranja', 150]], ['', ''],
    ['Tuesta el pan y frótalo con el tomate cortado.', 'Añade el aceite y el jamón.', 'Pela la naranja y ponla al lado.'], ['Toast the bread and rub it with the cut tomato.', 'Add the oil and the ham.', 'Peel the orange and serve it on the side.']);
  q('skyrkiwi', 'Skyr con kiwi, muesli y semillas', 'Skyr with kiwi, muesli and seeds', 'breakfast', ['fast', 'veg', 'light', 'muscle'], 4, 'bowl', [['skyr', 220], ['kiwi', 120], ['muesli', 35], ['semcalabaza', 10]], ['', ''],
    ['Pon el skyr en un bol.', 'Coloca encima el kiwi en rodajas, el muesli y las semillas.'], ['Spoon the skyr into a bowl.', 'Top with sliced kiwi, muesli and seeds.']);
  q('pasta_atun', 'Pasta integral con atún y tomate', 'Wholewheat pasta with tuna and tomato', 'lunch', ['fast', 'muscle'], 15, 'plate', [['pastaint', 220], ['atun', 100], ['tomatetrit', 150], ['cebolla', 50], ['aceituna', 20], ['aceite', 7]], ['Orégano y sal', 'Oregano and salt'],
    ['Cuece la pasta 9 minutos y guarda un poco del agua.', 'Mientras, pocha la cebolla en el aceite 4 minutos, añade el tomate y el orégano y cuece 5 minutos.', 'Mezcla la pasta con la salsa, el atún y las aceitunas; aligera con el agua si hace falta.'], ['Boil the pasta for 9 minutes and keep some of the water.', 'Meanwhile soften the onion in the oil for 4 minutes, add the tomatoes and oregano and simmer for 5 minutes.', 'Toss the pasta with the sauce, tuna and olives; loosen with the water if needed.']);
  q('bolpollo', 'Bol de arroz, pollo y brócoli', 'Chicken, rice and broccoli bowl', 'lunch', ['muscle'], 25, 'bowl', [['arroz', 200], ['pollo', 150], ['brocoli', 130], ['zanahoria', 60], ['salsasoja', 12], ['aceite', 6]], ['Jengibre y sésamo al gusto', 'Ginger and sesame to taste'],
    ['Cuece el arroz 15 minutos y déjalo reposar tapado.', 'Cuece el brócoli y la zanahoria al vapor 5 minutos.', 'Saltea el pollo en tiras en el aceite 6 minutos y termina con la soja y el jengibre.', 'Monta el bol con todo por zonas.'], ['Cook the rice for 15 minutes and let it stand covered.', 'Steam the broccoli and carrot for 5 minutes.', 'Stir-fry the chicken strips in the oil for 6 minutes, finishing with the soy sauce and ginger.', 'Build the bowl in sections.']);
  q('garbanzosesp', 'Garbanzos con espinacas y huevo', 'Chickpeas with spinach and egg', 'lunch', ['veg', 'muscle'], 20, 'bowl', [['garbanzo', 200], ['espinaca', 120], ['tomatetrit', 100], ['huevo', 60], ['ajo', 5], ['aceite', 8]], ['Comino y pimentón', 'Cumin and paprika'],
    ['Cuece el huevo 9 minutos y enfríalo en agua.', 'Dora el ajo en el aceite 1 minuto, añade el comino, el pimentón y el tomate, y cuece 5 minutos.', 'Añade los garbanzos y las espinacas y remueve 4 minutos.', 'Sirve con el huevo partido.'], ['Boil the egg for 9 minutes and cool it in water.', 'Cook the garlic in the oil for 1 minute, add the cumin, paprika and tomatoes and simmer for 5 minutes.', 'Add the chickpeas and spinach and stir for 4 minutes.', 'Serve with the halved egg.']);
  q('quinoafeta', 'Ensalada de quinoa, pepino y feta', 'Quinoa, cucumber and feta salad', 'lunch', ['veg', 'light'], 20, 'bowl', [['quinoa', 180], ['pepino', 100], ['cherry', 100], ['feta', 40], ['garbanzo', 60], ['aceite', 7]], ['Limón, menta y pimienta', 'Lemon, mint and pepper'],
    ['Cuece la quinoa 14 minutos, escúrrela y deja que se temple.', 'Corta el pepino y los tomates.', 'Mezcla todo con el aceite, el limón y la menta.'], ['Boil the quinoa for 14 minutes, drain and let it cool a little.', 'Chop the cucumber and tomatoes.', 'Toss everything with the oil, lemon and mint.']);
  q('boniato', 'Boniato relleno de alubias negras', 'Sweet potato stuffed with black beans', 'lunch', ['veg'], 40, 'plate', [['boniato', 260], ['alubianegra', 130], ['maiz', 40], ['yogur', 40], ['aguacate', 40]], ['Lima, comino y cilantro', 'Lime, cumin and coriander'],
    ['Pincha el boniato y ásalo a 200 °C 35 minutos.', 'Calienta las alubias y el maíz con el comino 4 minutos.', 'Abre el boniato, rellénalo y termina con el yogur y el aguacate.'], ['Prick the sweet potato and roast at 200 °C for 35 minutes.', 'Warm the beans and corn with the cumin for 4 minutes.', 'Split the potato, fill it and finish with the yoghurt and avocado.']);
  q('merluza', 'Merluza con patata y judías verdes', 'Hake with potato and green beans', 'dinner', ['light', 'muscle'], 25, 'plate', [['merluza', 200], ['patata', 180], ['judiaverde', 130], ['limon', 15], ['aceite', 10]], ['Ajo, perejil y sal', 'Garlic, parsley and salt'],
    ['Cuece la patata en rodajas 12 minutos; añade las judías los últimos 6 minutos.', 'Haz la merluza en la sartén con la mitad del aceite, 3 minutos por lado.', 'Sirve con el resto del aceite, limón y perejil.'], ['Boil the sliced potato for 12 minutes, adding the beans for the last 6 minutes.', 'Pan-fry the hake in half the oil, 3 minutes a side.', 'Serve with the remaining oil, lemon and parsley.']);
  q('tofuwok', 'Salteado de tofu con fideos', 'Tofu and noodle stir-fry', 'dinner', ['veg', 'muscle'], 20, 'bowl', [['tofu', 170], ['fideo', 150], ['pimiento', 80], ['judiaverde', 70], ['zanahoria', 50], ['salsasoja', 15], ['cacahuete', 12], ['aceite', 5]], ['Lima y jengibre', 'Lime and ginger'],
    ['Seca el tofu, córtalo en dados y dóralo en el aceite 7 minutos.', 'Hidrata los fideos 4 minutos en agua caliente.', 'Saltea las verduras a fuego fuerte 4 minutos.', 'Junta todo con la soja, la lima y los cacahuetes.'], ['Pat the tofu dry, cube it and brown in the oil for 7 minutes.', 'Soak the noodles in hot water for 4 minutes.', 'Stir-fry the vegetables over high heat for 4 minutes.', 'Combine everything with the soy sauce, lime and peanuts.']);
  q('fajitas', 'Fajitas de pavo y pimientos', 'Turkey and pepper fajitas', 'dinner', ['muscle'], 20, 'plate', [['pavo', 150], ['tortillatrigo', 80], ['pimiento', 90], ['pimientoverde', 60], ['cebolla', 50], ['guacamole', 40], ['aceite', 5]], ['Comino, pimentón y lima', 'Cumin, paprika and lime'],
    ['Saltea el pimiento y la cebolla en tiras 6 minutos.', 'Añade el pavo en tiras con las especias y cocina 5 minutos.', 'Calienta las tortillas 1 minuto y rellénalas con el guacamole.'], ['Fry the sliced peppers and onion for 6 minutes.', 'Add the turkey strips and spices and cook for 5 minutes.', 'Warm the tortillas for 1 minute and fill them, adding the guacamole.']);
  q('cremacalabaza', 'Crema de calabaza con huevo y pipas', 'Pumpkin soup with egg and seeds', 'dinner', ['veg', 'light'], 30, 'bowl', [['calabaza', 300], ['patata', 80], ['cebolla', 60], ['huevo', 120], ['semcalabaza', 12], ['aceite', 6]], ['Nuez moscada y sal', 'Nutmeg and salt'],
    ['Rehoga la cebolla en el aceite 5 minutos.', 'Añade la calabaza, la patata y agua hasta cubrir, y cuece 18 minutos.', 'Cuece los huevos aparte 8 minutos.', 'Tritura la crema y sírvela con el huevo picado y las pipas.'], ['Soften the onion in the oil for 5 minutes.', 'Add the pumpkin, potato and water to cover, and simmer for 18 minutes.', 'Boil the eggs separately for 8 minutes.', 'Blend the soup and serve with chopped egg and the seeds.']);
  q('gambasarroz', 'Arroz integral con gambas y guisantes', 'Brown rice with prawns and peas', 'dinner', ['muscle', 'light'], 20, 'bowl', [['arrozint', 180], ['gamba', 150], ['guisante', 80], ['huevo', 60], ['zanahoria', 40], ['aceite', 7]], ['Ajo y cebollino', 'Garlic and chives'],
    ['Saltea la zanahoria en dados y los guisantes en el aceite 4 minutos.', 'Añade las gambas y el ajo y cocina 3 minutos.', 'Agrega el arroz ya cocido y el huevo batido, y remueve 2 minutos.'], ['Fry the diced carrot and peas in the oil for 4 minutes.', 'Add the prawns and garlic and cook for 3 minutes.', 'Stir in the cooked rice and beaten egg for 2 minutes.']);
  q('pollohorno', 'Pollo al horno con patata y pimientos', 'Roast chicken with potato and peppers', 'dinner', ['muscle'], 45, 'plate', [['muslo', 160], ['patata', 200], ['pimiento', 80], ['cebolla', 60], ['aceite', 5]], ['Tomillo, limón y sal', 'Thyme, lemon and salt'],
    ['Calienta el horno a 200 °C.', 'Pon la patata, el pimiento y la cebolla en la bandeja con el aceite y el tomillo.', 'Coloca el pollo encima y hornea 40 minutos, hasta que el jugo salga claro.'], ['Heat the oven to 200 °C.', 'Spread the potato, pepper and onion on a tray with the oil and thyme.', 'Set the chicken on top and roast for 40 minutes, until the juices run clear.']);
  q('requesonfresa', 'Requesón con fresas y almendras', 'Cottage cheese with strawberries and almonds', 'snack', ['fast', 'veg', 'light', 'muscle'], 3, 'bowl', [['requeson', 170], ['fresa', 120], ['almendra', 10], ['miel', 5]], ['', ''],
    ['Pon el requesón en un bol con las fresas cortadas.', 'Añade las almendras picadas y la miel.'], ['Put the cottage cheese in a bowl with the sliced strawberries.', 'Add the chopped almonds and honey.']);
  q('platanocrema', 'Tostada de crema de cacahuete y plátano', 'Peanut butter and banana toast', 'snack', ['fast', 'veg'], 4, 'toast', [['panint', 40], ['cremacacahuete', 18], ['platano', 80]], ['Canela', 'Cinnamon'],
    ['Tuesta el pan y úntalo con la crema de cacahuete.', 'Coloca el plátano en rodajas y espolvorea canela.'], ['Toast the bread and spread it with the peanut butter.', 'Top with sliced banana and a dusting of cinnamon.']);
  q('batidocacao', 'Batido de cacao, plátano y leche', 'Cocoa, banana and milk shake', 'snack', ['fast', 'veg', 'muscle'], 4, 'glass', [['leche', 300], ['platano', 120], ['batido', 120], ['avena', 20], ['cacao', 8]], ['', ''],
    ['Tritura todo durante 1 minuto, hasta que quede fino.', 'Sírvelo frío.'], ['Blend everything for 1 minute until smooth.', 'Serve cold.']);
})();
