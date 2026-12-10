// Демонстраційні ціни, розміри та назви. Фотографії зберігаються в assets.
const inventory = [
  {id:'vest',name:'Жилет «Flash»',color:'Чорний глянець',category:'Жилети',price:2680,sizes:['S','M','L','XL'],image:'flash',alt:'Чорний об’ємний жилет поверх синього худі'},
  {id:'coal',name:'Худі «Shadow»',color:'Графіт',category:'Худі та світшоти',price:1990,sizes:['S','M','L','XL'],image:'graphite',alt:'Чорне худі з кишенею спереду'},
  {id:'chain',name:'Ланцюг «Glint»',color:'Сріблястий',category:'Аксесуари',price:650,sizes:['50 см','55 см'],image:'chain',alt:'Сріблястий ланцюг у контровому світлі'}, 
  {id:'layer', name:'Куртка «Контур»', color:'Темно-синій', category:'Куртки', price:2490, sizes:['S','M','L'], image:'jacket', alt:'Темно-синя куртка поверх білої футболки'},
  {id:'hood', name:'Худі «Пауза»', color:'Молочний', category:'Худі та світшоти', price:1850, sizes:['XS','S','M','L'], image:'hood', alt:'Біле худі з капюшоном, вигляд зі спини'},
  {id:'denim', name:'Джинси «Траєкторія»', color:'Блакитний денім', category:'Штани', price:2180, sizes:['S','M','L','XL'], image:'skate-denim', alt:'Вільні блакитні джинси на скейтері в русі'},
  {id:'tee', name:'Футболка «Площина»', color:'Білий', category:'Футболки', price:850, sizes:['XS','S','M','L','XL'], image:'tee', alt:'Однотонна біла футболка з короткими рукавами'},
  {id:'sun', name:'Світшот «Сонце»', color:'Шафрановий', category:'Худі та світшоти', price:1590, sizes:['S','M','L'], image:'sweat', alt:'Жовтий світшот із довгим рукавом на скейтері'},
  {id:'indigo', name:'Джинси «Глибина»', color:'Індиго', category:'Штани', price:1990, sizes:['M','L','XL'], image:'jeans', alt:'Складений синій денім крупним планом'},
  {id:'over', name:'Сорочка «Пісок»', color:'Пісочний', category:'Сорочки', price:1450, sizes:['S','M','L'], image:'campaign', alt:'Світла сорочка вільного крою поверх футболки'},
  {id:'concrete', name:'Штани «Бетон»', color:'Світло-сірий', category:'Штани', price:1780, sizes:['XS','S','M'], image:'lineup', alt:'Широкі сірі штани на скейт-майданчику'}
];
