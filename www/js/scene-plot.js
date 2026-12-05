class PlotScene extends Phaser.Scene {
    constructor(options){
		super(options);
		s = this;

		this.glowOffsets = {};

		this.dragging = false;
	}
	

	preload (){
	}

	create(){

		let cs = document.getElementsByTagName("canvas");
		let canvas = cs[0];
		let w = 300;
		let h = 300;

		let cpath = new CardinalPath(w, h, 5000);
//		Phaser.Math.RND.sow("asdpoi");
		cpath.recurseCardinals({x: w * .5, y: h * .5});
//		cpath.recurseCardinalsIsland({x: w * .4, y: h * .4});
		console.log(cpath.totalPop);
		if(cpath.totalPop < 50){
//			cpath.reinit();
//			cpath.recurseCardinalsIsland({x: w * .7, y: h * .65});
//			console.log(cpath.totalPop);
		}


//		cpath.someSides(3, .75);
		cpath.thinOddRowsCols();

		cpath.collapseFromOdd();
		cpath.expand();
		let colorMap = [{r:0, g:0, b:255}, {r:255, g:0, b:0}, {r:255, g:255, b:255}, {r:0, g:255, b:0}, {r: 0, g: 0, b: 0}];
		cpath.visualize(canvas, colorMap);

		//hide phaser canvas
		cs[1].style.display = "none";
		canvas.style.transformOrigin = "0 0";
		canvas.style.transform = "scale(4)";
		canvas.style.marginLeft = "100px";
		canvas.style.marginRight = "100px";
	}


	update(t, dt){

	}

}