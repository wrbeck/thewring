class Weather {


	constructor(scene){
		this.scene = scene;
		this.windMag = .02;
		this.windV = new Phaser.Math.Vector2(this.windMag, 0);
		this.windHeading = Math.PI * .5; //From the east
		this.windV.rotate(this.windHeading);
		this.modPhase = 0;
		this.wavePhaseX = 0;
		this.wavePhaseY = 0;
		this.modRate = .0223;
		this.waveRateX = .0451;
		this.waveRateY = .0477;
		this.waveLength = .02;
		this.waveMaxAmp = 1; //40;
		this.waveAmp = 0;

	}

	init(distCamToShip){

		let flashCfg = {
			key: "lightningFlash",
			
			frames: this.scene.anims.generateFrameNames('sprites', { prefix: 'stormbelow', end: 4 }),
		
			// time
			delay: 0,
			frameRate: 12,
			timeScale: 1,
			
			// repeat
			repeat: 0, // set to (-1) to repeat forever
		}

		
		this.lightningFlash = this.scene.anims.create(flashCfg);

		let lowAlt = this.scene.floorAlt - 4500;
		let hiAlt = lowAlt + 1000;

		this.stormBelow = new Fluids(this.scene, this.scene.Cam, this.scene.playerShip, 
			{
				centerOff: distCamToShip, 
				alt: lowAlt,
				fov: 1.0,
				nearRadius: 50,
				radiusPow: .3,
				radius: 200,
				fadeIn: .012,
				fadeOut: .012,
				lifespan: 5000,
				keepOffscreen: false,
				pace: 100,
				alphaDest: .5,
				altWidth: 4,
				count: 400,
				scale: 10,
				animated: true,
				frames: ['cloud-below'],
				name: 'stormbelow',
				fixedAlt: true,
				fadedInCallback: (item)=>{
					if(!item.isAnimated) return;
					item.play({key: "lightningFlash"});
				},
				reintroCallback: function(item){
					if(Math.random() > .93){
						item.alt = lowAlt;
						item.isAnimated = true;
						item.setFrame('stormbelow0');
					} else {
						item.isAnimated = false;
						item.alt = hiAlt;
						item.setFrame('cloud-below');
					}
				}
			}
		);

		this.stormBelow.preload();

	}


	changeWind(heading = 0, str = 1){
		this.windV = new Phaser.Math.Vector2(str, 0);
		this.windV.rotate(heading);
		this.windHeading = heading;
	}


	update(t, dtfac, cycle){
		this.stormBelow.update(t, dtfac);
		this.modPhase += dtfac * this.modRate;
		this.wavePhaseX += dtfac * this.waveRateX;
		this.wavePhaseY += dtfac * this.waveRateY;
	}

}