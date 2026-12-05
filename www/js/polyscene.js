class PolyScene extends Phaser.Scene {
    constructor(options){
		super(options);
		s = this;

		this.glowOffsets = {};

		this.dragging = false;
	}
	

	preload (){
		this.load.atlas("sprites", "assets/sprites.png", "assets/sprites.json");
		this.load.aseprite("charrun", "assets/char-run2.png", "assets/char-run2.json");
	}

	addToMenu(menu, obj){
		let option = document.createElement("option");
		option.value = obj.frame;
		this.glowOffsets[obj.frame] = obj.glowOffset;
		option.innerHTML = obj.frame;
		menu.appendChild(option);
	}

	create(){

		this.cameras.main.setZoom(1);

		let biome = Biomes.default;
		let menu = document.createElement("select");
		menu.addEventListener("change", (e) =>{
			let frame = e.target.value;	
			this.obj.setFrame(frame);
			let frameg = e.target.value.replace(")","-glow)");
			this.objGlow.setFrame(frameg);
			this.objGlow.setPosition(this.glowOffsets[frame].x, this.glowOffsets[frame].y);
		});

		document.body.insertBefore(menu, document.body.firstChild);

		for(let obj of biome.small) this.addToMenu(menu, obj);
		for(let obj of biome.medium) this.addToMenu(menu, obj);
		for(let obj of biome.large) this.addToMenu(menu, obj);


		this.cameras.main.setScroll(-game.config.width * .5, -game.config.height * .5);

		this.obj = this.add.image(0, 0, "sprites", "cloud");
		//this.obj.setOrigin(0,0);
		this.gr = this.add.graphics();
		this.gr.fillStyle(0xff00ff);

		this.objGlow = this.add.image(0, 0, "sprites", "cloud");


		this.markers = [];
		for(let i=0;i<20;i++){
			let m = this.add.image(0,0, "sprites", "marker");
			this.markers.push(m);
			m.setInteractive({draggable: true});
			m.setVisible(false);
			m.active = false;
		}

		this.input.on("pointerup", (ptr)=>{
			if(this.dragging){
				this.dragging = false;

				this.buildPoly();
				return;
			}
			//find free marker
			for(let m of this.markers){
				if(m.active) continue;

				m.active = true;
				m.setVisible(true);
				m.setPosition(ptr.worldX, ptr.worldY);
				return;
			}
		});

		this.input.on("gameobjectdown", (ptr, g) => {
			if(ptr.event.shiftKey){
				g.setVisible(false);
				g.active = false;
				this.buildPoly();
			}
		});


		this.input.on('dragstart', (pointer, gameObject) => {
            //  This will bring the selected gameObject to the top of the list
            this.children.bringToTop(gameObject);
			this.dragging = true;

        }, this);

        this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
            gameObject.x = dragX;
            gameObject.y = dragY;
        });


		// let p = new Phaser.Geom.Polygon([128,5.5,228,2.5,269,61.5,349,100.5,384,159.5,324,188.5,30,191.5,41,117.5,35,65.5]);
		// this.gr.fillPoints(p.points);
	}



	buildPoly(){
		this.gr.clear();
		this.gr.lineStyle(5, 0xff00ff, 1.0);
		this.gr.beginPath();
		this.gr.moveTo(this.markers[0].x, this.markers[0].y);
		for(let m of this.markers){
			if(!m.active) continue;
			this.gr.lineTo(m.x, m.y);
		}

		this.gr.closePath();
		this.gr.strokePath();

		this.printPoints();
	}


	printPoints(){
		let points = [];
		for(let m of this.markers){
			if(!m.active) continue;
			points.push(m.x);
			points.push(m.y);
		}

		console.log(JSON.stringify(points));

	}


	update(){
		
	}

}