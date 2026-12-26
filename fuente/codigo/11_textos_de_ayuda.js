// ===== Paneles: pausa, inventario, objetos, guía y tutorial =====
let botsOn=true,conRunas=false,pausado=false;
const NARMA={pistola:'Pistola',escopeta:'Escopeta',metralleta:'Metralleta',cohete:'Lanzacohetes',espada:'Espada',martillo:'Martillo',baston:'Bastón Arcano'};
const DESC={
  fuego:'Bola enorme que explota y deja llamas en el suelo.',agua:'Ola que arrastra. Crece sobre suelo mojado y rompe contra las paredes. Mantén el gatillo: los trae hacia ti.',hielo:'Lanza que estalla en cristales y congela.',rayo:'Nube que persigue enemigos y lanza rayos.',
  tierra:'Colmillos de piedra que avanzan por el suelo.',viento:'Tornado que levanta enemigos. Entra en su zona para subir.',planta:'Raíces que brotan y encierran al enemigo.',veneno:'Nube con ojos que persigue y envenena.',
  luz:'Disco que corta y vuelve a tu mano. Su zona te cura.',vacio:'Agujero negro: se abre donde sueltas el gatillo y atrae todo.',mistico:'Siete espadas que te rodean y atacan.',dragon:'Mantén el gatillo: caza y muerde. Suéltalo: vuelve, se enrosca y detiene hasta 90 de daño de balas.',
  pistola:'Precisa. 25 de daño y 12 balas por cargador.',escopeta:'7 perdigones y 6 cartuchos. Con la otra mano en el guardamanos bombeas tú, más rápido.',metralleta:'Mantén el gatillo. 7 por bala, 30 por cargador. Sujétala con las dos manos.',cohete:'Explota al chocar. 55 de daño. Un cohete a la vez: el siguiente entra por delante.',
  espada:'Muévela rápido para cortar. Bloquea otras espadas. Con las dos manos pega más.',martillo:'Golpe pesado que rompe paredes y sacude el suelo. Con las dos manos pega más.',baston:'Mantén para cargar y suelta. Stick: elemento. X o A: impulso. Agarre con la otra mano: barrera.',
  guante:'Lanza telarañas. Jala el brazo y sales hacia el lado contrario; con el agarre la red te recoge.',alas:'Aletea para volar. Abre los brazos para planear.',fruta:'Cura 60 de vida.',disco:'Llévalo de la espalda a la mano. Rebota, vuelve y toma el elemento de las zonas que cruza. Se busca en el mapa y da 3 lanzamientos.'
};
