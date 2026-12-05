


class Globe {
	
	constructor(scene, w, h){
		this.scene = scene;
		this.points = [];
		this.incRange = .5 * Math.PI;
		this.radRange = Math.PI;
		this.displayW = w;
		this.displayWh = this.displayW * .5;
		this.displayH = h;
		this.displayHh = this.displayH * .5;
		this.scaleFac = .3;

		this.centerX = 200;
		this.centerY = 200;
	}

	setCenter(x, y){
		this.centerX = x;
		this.centerY = y;
	}

	setupSprites(sheet, frame){
		this.sheet = sheet;
		this.defaultFrame =frame;
	}

	loadGrid(grid, withSprite = true){
		let yinv = 1/grid.length;
		let xinv = 1/grid[0].length;

		for(let y=0;y<grid.length;y++){
			for(let x=0;x<grid[y].length;x++){
				if(grid[y][x] == 0) continue;
				let angleInc = (2 * y * yinv - 1) * this.incRange;
				let angleRad = (2 * x * xinv - 1) * this.radRange;

				let img = null;
				if(withSprite) img = this.scene.add.image(0,0, this.sheet, this.defaultFrame);
				this.points.push({i: angleInc, r: angleRad, sprite: img});
			}
		}
console.log(this.points);
	}

	plotPoint(pt){
		let trueR = Phaser.Math.Angle.Wrap(pt.r + this.rOffset);
		let cosi = Math.cos(pt.i);
		let sinr = Math.sin(trueR);
		let sini = Math.sin(pt.i);
		let cosr = Math.cos(trueR);
		let screenx = this.displayWh * cosr * cosi + this.displayWh;
		let scale = sinr * cosi * this.scaleFac;
		let vertPerspective = .15 * this.displayHh * sini * sinr;
		let screeny = (.9 * this.displayHh * sini +  vertPerspective)  + this.displayHh;
		let depth = scale * 10;
		return {screenx, screeny, scale, depth}
	}

	renderPoint(pt){
		let coords = this.plotPoint(pt);
		pt.sprite.setPosition(this.centerX + coords.screenx, this.centerY + coords.screeny);
		pt.sprite.setDepth(coords.depth);
		pt.sprite.setScale(coords.scale + 1);
	}


	renderAll(offset){
		this.rOffset = offset;
		for(let p of this.points){
			this.renderPoint(p);
		}
	}

}