class World {

	constructor(scene, cam, seed = "SOMESEEDSTRING"){
		this.scene = scene;
		this.cam = cam;
		this.altTrack = 0;
		this.start = true;
		this.alt = this.scene.mainCloudAlt;
		this.altOff = 0;
		this.scale = Math.pow((100 / this.cam.cfg.horizonSq), .5); 
		this.extraYShift = .002;

		this.workingV = new Phaser.Math.Vector2();

		this.sky = scene.add.image(game.config.halfWidth, game.config.halfHeight, "sprites", "sky11");
		this.sky.setDepth(-99888888);
		this.sky.scaleX = game.config.width / 256;
		this.sky.scaleY = game.config.height / 256;
		ZEP.toAction(this.sky);

		this.horizon = scene.add.image(game.config.halfWidth, game.config.halfHeight, "sprites", "bg- (bluegrey)");//scene.add.tileSprite(0, game.config.halfHeight, game.config.width, 512, "sprites", "bg-grey");
		this.horizon.setDepth(-99888777);
		this.horizon.setOrigin(.5, 0);
		this.horizon.scaleX = game.config.width / 512;
		this.horizon.scaleY = game.config.height / 512;
		ZEP.toAction(this.horizon);

		this.bottom = scene.add.tileSprite(0, game.config.height, game.config.width, 256, "sprites", "grey");
		this.bottom.setDepth(-99888777);
		this.bottom.setTilePosition(0,0);
		this.bottom.setOrigin(0, 1);
		ZEP.toAction(this.bottom);

		// //this is the circle that we check to see if something from world grid needs loading
		this.nextFreeIslePtr = 0;
		this.islandPool = [];
		this.decalDist = 40;
		this.decalDistSq = this.decalDist * this.decalDist;
		this.decalPool = [];
		this.nextDecal = -1;
		this.islandClouds = [];
		this.distanceObjs = [];

		this.polys = {small: [], medium: [], large: []};
		this.flipPolys = {small: [], medium: [], large: []};

		//the map is the set of points in the perlin noise gen data
		this.mapSizeX = 500; //800
		this.mapSizeY = 500;
		this.mapRadius = this.mapSizeX * .5;

		//the grid is a logical chunking of the map; a chunk is the gridSize squared actuall map points.
		this.gridSize = 20;
		this.gridSizeInv = .05;
		this.prevGridPos = {}

		this.currentBiome = null;

		this.mapCoordScaling = 1;
		this.mapCoordScalingInv = 1;

		this.RND = new Phaser.Math.RandomDataGenerator([seed]);
		this.cam.meetWorld(this);
	}


	setDecalDist(dist){
		this.decalDist = dist;
		this.decalDistSq = this.decalDist * this.decalDist;
	}


	// -PI is starting at West edge
	getStartingPos(beyondRadius = 100, angle = -Math.PI){
		let radius = this.mapRadius + beyondRadius;
		this.workingV.setTo(radius, 0);
		this.workingV.rotate(angle);
		this.workingV.x += this.mapRadius;
		this.workingV.y += this.mapRadius;
		return {x: this.workingV.x, y: this.workingV.y}
	}

	getCenter(){
		return {x: this.mapRadius, y: this.mapRadius}
	}


	newMap(biome = "default"){
		this.currentBiome = Biomes[biome];

		let polyPointsSource = this.scene.cache.json.get(this.currentBiome.polyJsonKey);

			//VERY GOOD per Sprite style; with red as tall isles,
		let config = {"gridSizeX":35,"options":{"incMin":0.28,"incY":0.4,"incMax":0.15,"skipNeighbor":0},"options2":{"incMin":0.036000000000000004,"incY":0.1,"incMax":0.15,"skipNeighbor":0},"power":2,"below":0.09,"above":0.79,"hiBottom":0.03,"hiTop":0.44,"shift":-0.29,"skipNeighbor":2,"thinOnesRange":0,"lowsThresh":0.59,"thin2Thresh":0,"min2PerRow":0,"thin3Thresh":2,"min3PerRow":4,"keep3s":0,"isolate3dist":0,"power1":1.84,"power2":3.2600000000000002,"belowZeroPow":0.32,"belowZeroMult":0,"belowZeroInc":0.015,"BZbelow":0.05,"BZkeepNthRows":2,"BZskipNeighbor":1,"skipKeepChance":0.09,"skipKeepWhich":1,"clearBZNearVal":9,"clearBZNearValSize":2,"lowerBZValNear":5,"keepRows":3,"useRemap":1}

		//DENSE
		config = {"gridSizeX":35,"options":{"incMin":0.035,"incY":0.4,"incMax":0.15,"skipNeighbor":0},"options2":{"incMin":0.017,"incY":0.1,"incMax":0.15,"skipNeighbor":0},"power":1.52,"below":0.29,"above":0.8300000000000001,"hiBottom":0.27,"hiTop":0.4,"shift":-0.26,"skipNeighbor":5,"thinOnesRange":0,"lowsThresh":0.49,"thin2Thresh":0,"min2PerRow":0,"thin3Thresh":2,"min3PerRow":7,"keep3s":0,"isolate3dist":0,"power1":1.84,"power2":2.1,"belowZeroPow":0.32,"belowZeroMult":0,"belowZeroInc":0.015,"BZbelow":0.05,"BZkeepNthRows":2,"BZskipNeighbor":1,"skipKeepChance":0.06,"skipKeepWhich":3,"clearBZNearVal":9,"clearBZNearValSize":2,"lowerBZValNear":5,"keepRows":5,"useRemap":1}
		let gconfig =  {"gridSizeX":35,"options":{"incMin":0.06,"incY":0.4,"incMax":0.15,"skipNeighbor":0},"options2":{"incMin":0.017,"incY":0.1,"incMax":0.15,"skipNeighbor":0},"power":2.18,"below":0.39,"above":0.7000000000000001,"hiBottom":0.03,"hiTop":0.44,"shift":-0.29,"skipNeighbor":2,"thinOnesRange":0,"lowsThresh":0.6,"thin2Thresh":0,"min2PerRow":0,"thin3Thresh":2,"min3PerRow":4,"keep3s":0,"isolate3dist":0,"power1":1.84,"power2":4.26,"belowZeroPow":0.32,"belowZeroMult":0,"belowZeroInc":0.015,"BZbelow":0.05,"BZkeepNthRows":2,"BZskipNeighbor":1,"skipKeepChance":0.09,"skipKeepWhich":1,"clearBZNearVal":9,"clearBZNearValSize":2,"lowerBZValNear":5,"keepRows":3,"useRemap":1}

		this.polys.small = [];
		this.polys.medium = [];
		this.polys.large = [];
		this.polys.veryLarge = [];
		this.flipPolys.small = [];
		this.flipPolys.medium = [];
		this.flipPolys.large = [];
		this.flipPolys.veryLarge = [];
		
		for(let isl of this.currentBiome.small){
			let points = polyPointsSource[isl.frame]?.polygon;
			let poly = new Phaser.Geom.Polygon(points);
			this.polys.small.push(poly);
			poly = new Phaser.Geom.Polygon(points);
			Helpers.flipPoints(poly.points);
			this.flipPolys.small.push(poly);
		}

		for(let isl of this.currentBiome.medium){
			let points = polyPointsSource[isl.frame]?.polygon;
			let poly = new Phaser.Geom.Polygon(points);
			this.polys.medium.push(poly);
			poly = new Phaser.Geom.Polygon(points);
			Helpers.flipPoints(poly.points);
			this.flipPolys.medium.push(poly);
		}

		for(let isl of this.currentBiome.large){
			let points = polyPointsSource[isl.frame]?.polygon;
			let poly = new Phaser.Geom.Polygon(points);
			this.polys.large.push(poly);
			poly = new Phaser.Geom.Polygon(points);
			Helpers.flipPoints(poly.points);
			this.flipPolys.large.push(poly);
		}

		for(let isl of this.currentBiome.veryLarge){
			let points = polyPointsSource[isl.frame]?.polygon;
			let poly = new Phaser.Geom.Polygon(points);
			this.polys.veryLarge.push(poly);
			poly = new Phaser.Geom.Polygon(points);
			Helpers.flipPoints(poly.points);
			this.flipPolys.veryLarge.push(poly);
		}

		IsleWorld.init(this.mapSizeX, this.mapSizeY, config);
		IsleWorld.meetWorld(this);

		let cs = document.getElementsByTagName("canvas");
		let canvas = cs[0];
		canvas.style.transform = "scale(2)";
		canvas.style.transformOrigin = "0 0";
//comment this to use visualization
document.body.removeChild(canvas);
canvas = false;
		IsleWorld.create(1235, canvas);
		IsleWorld.fleshoutMap(this.currentBiome);

		//copy ref to us; Isleworld can now create a new one
		this.map = IsleWorld.map;
	}


	popDistantObjects(pos, horizon = 100){
		let everyThous = pos.x * .001;
		let angle = -1.5708 - everyThous * .25;
		this.northStorm = new Object360Horizon(this.scene, angle, ZEP.bounds.centery, 0, horizon - 10, "bg- (greatStorm)", 1);
		this.northStorm.body.setOrigin(.5, 1);
		this.northStorm.setFixedDepth(-99888888);
ZEP.storm = this.northStorm;
		//obj.setFixedPosition(this.cam, game.config.halfHeight, 0, -500); // game.config.halfHeight
		this.distanceObjs.push(this.northStorm);
		this.cam.addSet("distantObjs", this.distanceObjs);
	}



	preloadVisibles(pos){
		let gridPos = this.getGridFromMap(pos);
		//iterate thru horizon offsets and grab grid to populate
		for(let pt of this.horizonOffsets){

			//fill pt
			this.renderIslandsInGrid(gridPos.x + pt.x, gridPos.y + pt.y);

			//then fill lower half circle or
			if(pt.y > 0){
				for(let y=pt.y -1 ; y> -1; y--){
					this.renderIslandsInGrid(gridPos.x + pt.x,gridPos.y +  y);
				}
			}

			// fill upper half circle
			else if(pt.y < 0){
				for(let y=pt.y +1 ; y< 1; y++){
					this.renderIslandsInGrid(gridPos.x + pt.x, gridPos.y + y);
				}
			}
		}

		this.prevGridPos = gridPos;
	}


	loadAll(){
		for(let y=0;y<this.map.length;y++){
			for(let x=0;x<this.map[y].length;x++){
				let cell = this.map[y][x];
				if(cell.val !== 0){ //  && !cell.active){
					//cell.active = true;
					this.placeIsland(x + cell.xoff, y + cell.yoff, this.scene.floorAlt + 60, cell.type, cell.i, cell.flip, cell.scl);
				}
			}
		}

	}



	buildIslandPool(n = 3000){
		for(let i=0;i<n;i++){
			let isle = new Island(this.scene, -999999, -999999, 0, this.decalDistSq);
			this.islandPool.push(isle);
		}
		this.cam.addSet("islands", this.islandPool);
	}


	buildDecals(n = 3000){
		for(let i=0;i<n;i++){
			let d = this.scene.add.image(0,0, "sprites", "compass (winchTop)");
			d.active = false;
			d.setVisible(false);
			ZEP.toAction(d);
			d.biomeOffset = {x: 0, y: 0}
			d.parent = null;
			this.decalPool.push(d);
		}
	}


	getDecal(){
		for(let i=0;i<this.decalPool.length; i++){
			this.nextDecal++;
			if(this.nextDecal == this.decalPool.length) this.nextDecal = 0;
			if(this.decalPool[this.nextDecal].active) continue;

			//found inactive one
			this.decalPool[this.nextDecal].active = true;
			this.decalPool[this.nextDecal].alpha = 1;
			this.decalPool[this.nextDecal].flipX = false;
			return this.decalPool[this.nextDecal];
		}
		console.log("NO FREE DECALS");
		return false;
	}



	placeIsland(x, y, alt, type = "medium", index = 0, flip = false, scale = 1){
		//find next island
		for(let i=0;i<this.islandPool.length; i++){
			this.nextFreeIslePtr++;
			if(this.nextFreeIslePtr == this.islandPool.length) this.nextFreeIslePtr = 0;
			if(!this.islandPool[this.nextFreeIslePtr].active){
				let isl = this.islandPool[this.nextFreeIslePtr];
				let frame = this.currentBiome[type][index].frame;
				isl.setFrame(type, frame, index);
				isl.setup(flip, scale);
				let altOffset = this.currentBiome[type][index].altOffset;
				isl.setPosition(x, y, alt + altOffset);
				isl.active = true;
//let d= this.getDecal();
//if(d) isl.addDecal(d, "compass (winchTop)", {x: 0, y: 0});
				return isl;
			}
		}

		console.log("NO FREE ISLANDS!! auto pool increase??? ");
		return false;
	}


	getGridFromMap(mapPos){ 
		let x = Math.floor(mapPos.x * this.gridSizeInv * this.mapCoordScalingInv);
		let y = Math.floor(mapPos.y * this.gridSizeInv * this.mapCoordScalingInv);
		return {x, y}
	}



	drawEarth(){
	}


	/**
	 * 
	 * @param {*} centerPt object with screen x y props
	 * @param {*} aabb object with w, h, which are 1/2 widths and heights of the bounding box
	 */
	checkScreenAABB(centerPt, aabb){
//		let r = this.scene.add.rectangle(centerPt.x, centerPt.y, 5, 5, 0xff00ff);
		let hitPool = [];
		for(let i=0;i<this.decalPool.length; i++){
			let d = this.decalPool[i];
			if(false == d.active) continue;
			let hw = .5 * d.displayWidth;
			if(centerPt.x + aabb.w < d.x - hw) continue;
			if(centerPt.x - aabb.w > d.x + hw) continue;
			let hh = .5 * d.displayHeight;
			if(centerPt.y + aabb.h < d.y - hh) continue;
			if(centerPt.y - aabb.h > d.y + hh) continue;
			hitPool.push(d);
		}

		if(hitPool.length == 0) return false;
		return hitPool;
	}



	update(t, dtms, cycle){
		if(game.altScreenY < game.config.halfHeight){
			this.horizon.y = Math.max(0, game.config.halfHeight - .4 * (game.config.halfHeight - game.altScreenY));

		} else {
			this.horizon.y = game.config.halfHeight
		}
	}

}