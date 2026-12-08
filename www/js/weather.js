class Weather {


	constructor(scene){
		this.scene = scene;
		this.windMag = 0;//.005; //max .03
		this.windV = new Phaser.Math.Vector2(this.windMag, 0);
		this.windHeading = Math.PI; //From the east
		this.windV.rotate(this.windHeading);
		this.modPhase = 0;
		this.wavePhaseX = 0;
		this.wavePhaseY = 0;
		this.modRate = .0123;
		this.waveRateX = .0151;
		this.waveRateY = .0177;
		this.waveLength = .001;
		this.waveMaxAmp = 40; //40;
		this.waveAmp = 0;

	}

	init(distCamToShip){

		// let flashCfg = {
		// 	key: "lightningFlash",
			
		// 	frames: this.scene.anims.generateFrameNames('sprites', { prefix: 'stormbelow', end: 4 }),
		
		// 	// time
		// 	delay: 0,
		// 	frameRate: 12,
		// 	timeScale: 1,
			
		// 	// repeat
		// 	repeat: 0, // set to (-1) to repeat forever
		// }

		
		// this.lightningFlash = this.scene.anims.create(flashCfg);

		let lowAlt = this.scene.seaLevel - 50;

		this.ocean = new Waves(this.scene, this.scene.Cam, this.scene.playerShip, 
			{
				centerOff: distCamToShip, 
				alt: lowAlt,
				fov: 2,
				nearRadius: 0,
				radiusPow: .3,
				radius: 180,
				fadeIn: .012,
				fadeOut: .012,
				lifespan: 2000,
				keepOffscreen: true,
				altWidth: 0,
				count: 300,
				scale: 1,
				animated: true,
				frames: ['wave1'],
				name: 'waves',
				fixedAlt: true,
				fadedInCallback: (item)=>{
					// if(!item.isAnimated) return;
					// item.play({key: "lightningFlash"});
				},
				reintroCallback: function(item){
					// item.isAnimated = false;
					// item.alt = lowAlt;
					// item.setFrame('wave1');
				}
			}
		);

		this.ocean.preload();
		this.ocean.preSpread();

	}


	changeWind(heading = 0, str = 1){
		this.windV = new Phaser.Math.Vector2(str, 0);
		this.windV.rotate(heading);
		this.windHeading = heading;
	}


	update(t, dtfac, cycle){
		this.ocean.update(t, dtfac);
		this.modPhase += dtfac * this.modRate;
		this.wavePhaseX += dtfac * this.waveRateX;
		this.wavePhaseY += dtfac * this.waveRateY;
	}

}