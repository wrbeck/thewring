const CFragShaderWaterline = `
#define SHADER_NAME Waterline

precision mediump float;

precision mediump float;

uniform sampler2D uMainSampler;
uniform float uTime;
uniform vec2 uScreenXY;
uniform vec2 uTextureSize;
uniform bool uWaterline;

varying vec2 outTexCoord;
varying float outTexId;
varying vec4 outTint;
varying vec2 fragCoord;


float rnd(vec2 Pos){
	return fract(abs(sin(Pos.x * Pos.y * 313.3137539)) * 787.3951263);
}


void main()
{
	//this pixel pos is outTextCoord
	//y is top 1 bottom 0!!!
	// sea green:r 0.23828125,  g 0.34375 b 0.32421875

	//---------------SETUP

	vec2 onePixel = vec2(1.0, 1.0) / uTextureSize;
    vec4 texture = texture2D(uMainSampler, vec2(outTexCoord.x, outTexCoord.y));
	vec4 color = texture;

	float focusX = uScreenXY.x * onePixel.x;
	float hullWidth = 30.0 * onePixel.x;
	float hullWidthInv = 1.0 / hullWidth;// 0.066667 * onePixel.x;

	float tipAmp = 0.05;
	float totalAmp = .125;
	


	//-----------------WAVE CALC

	//covert hull px to screen fraction
	float distToHull = clamp(focusX - outTexCoord.x, -hullWidth, hullWidth);
	distToHull = distToHull * hullWidthInv * 1.5708;

	float dip = 0.01 * -cos(distToHull);

	if(uWaterline){
		totalAmp = .5;
		tipAmp = .04;
		dip = 0.0;
	}


	float mod1 = sin(0.001 * uTime);
	float wave1Xlen = outTexCoord.x * (10.0 + 2.0 * mod1);
	float wave1 = 0.015 * sin(wave1Xlen - 0.005 * uTime + 0.5 * mod1);

	float mod2 =  sin(0.00133 * uTime);
	float ampMod = abs(sin(0.006 * uTime + outTexCoord.x * 5.0));
	float wave2Xlen = outTexCoord.x * (25.0 + 2.0 * mod2);
	float wave2 = tipAmp * sin(wave2Xlen + .003 * uTime + mod2);

	//----wave tips
	float wave2Tips = (tipAmp - abs(wave2)) * ampMod;

	float baseY = uScreenXY.y;
//	baseY = 200.0;

	float yTop = (1.0 - baseY * onePixel.y) + totalAmp * (wave1 + wave2Tips) + dip;
	float fxdepth = 600.0 * onePixel.y;
	float yBot = yTop - fxdepth;

	//if below wave line, we start with opace and fade to original texture color
	if(outTexCoord.y < yTop && outTexCoord.y > yBot){
		float depth = (outTexCoord.y - yBot) + 0.15;
		float opacInv = depth / fxdepth ;
		if(opacInv > 1.0) opacInv = 1.0;
		float opacity = 1.0 - opacInv;
		float red = texture.r * opacity + 0.23828125 * opacInv;
		float green = texture.g * opacity + 0.34375 * opacInv;
		float blue = texture.b * opacity + 0.32421875 * opacInv;

		//fade in white tips
		// if(uWaterline && yTop - outTexCoord.y <= onePixel.y){
		// 	float waveTipAmpInv = 1.0 / ( tipAmp * ampMod);
		// 	float waveTipWhite = pow(wave2Tips * waveTipAmpInv, 2.0);
		// 	float waveTipClear = 1.0 - waveTipWhite;

		// 	red = red * waveTipClear + waveTipWhite;
		// 	green = green * waveTipClear + waveTipWhite;
		// 	blue = blue * waveTipClear + waveTipWhite;
		// }

		color = vec4(red, green, blue, 1.0);
	} 

	//distance to center
//	float distToFocusX = focusX - outTexCoord.x;

	gl_FragColor = color;
}
`;





/*
	CONTOURS
*/
class FXWaterline extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline
{
    constructor (game)
    {
        super({
            game,
            shaders: [
                {
                    name: 'FXNite',
                    fragShader: CFragShaderWaterline,
                    uniforms: [
						'uProjectionMatrix',
						'uMainSampler',
						'uTime',
						'uCenterY'
					]
                }
            ]
        });

        this._speed = 0.0005;
    }

    onPreRender (){
		this.setBoolean("uWaterline", this.game.uWaterline);
        this.set1f('uTime', ZEP.scene.t);
        this.set2f('uScreenXY', this.game.screenX, this.game.altScreenY);
		this.set2f("uTextureSize", game.config.width, game.config.height);
	}

}