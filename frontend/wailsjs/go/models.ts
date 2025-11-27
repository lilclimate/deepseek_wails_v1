export namespace main {
	
	export class Config {
	    ollamaPath: string;
	    chatboxPath: string;
	    modelsPath: string;
	    autoStart: boolean;
	    minimizeToTray: boolean;
	    proxyURL: string;
	    ollamaPort: number;
	
	    static createFrom(source: any = {}) {
	        return new Config(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.ollamaPath = source["ollamaPath"];
	        this.chatboxPath = source["chatboxPath"];
	        this.modelsPath = source["modelsPath"];
	        this.autoStart = source["autoStart"];
	        this.minimizeToTray = source["minimizeToTray"];
	        this.proxyURL = source["proxyURL"];
	        this.ollamaPort = source["ollamaPort"];
	    }
	}
	export class ModelInfo {
	    name: string;
	    size: number;
	    sizeStr: string;
	    parameters: string;
	    description: string;
	    installed: boolean;
	
	    static createFrom(source: any = {}) {
	        return new ModelInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.name = source["name"];
	        this.size = source["size"];
	        this.sizeStr = source["sizeStr"];
	        this.parameters = source["parameters"];
	        this.description = source["description"];
	        this.installed = source["installed"];
	    }
	}
	export class ResourceInfo {
	    cpuPercent: number;
	    memoryUsed: number;
	    memoryTotal: number;
	    memoryPercent: number;
	    gpuPercent: number;
	    gpuMemoryUsed: number;
	
	    static createFrom(source: any = {}) {
	        return new ResourceInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.cpuPercent = source["cpuPercent"];
	        this.memoryUsed = source["memoryUsed"];
	        this.memoryTotal = source["memoryTotal"];
	        this.memoryPercent = source["memoryPercent"];
	        this.gpuPercent = source["gpuPercent"];
	        this.gpuMemoryUsed = source["gpuMemoryUsed"];
	    }
	}
	export class ServiceStatus {
	    running: boolean;
	    pid: number;
	    url: string;
	    error: string;
	
	    static createFrom(source: any = {}) {
	        return new ServiceStatus(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.running = source["running"];
	        this.pid = source["pid"];
	        this.url = source["url"];
	        this.error = source["error"];
	    }
	}
	export class SystemInfo {
	    os: string;
	    arch: string;
	    memory: number;
	    memoryGB: string;
	    diskFree: number;
	    diskFreeGB: string;
	    hasGPU: boolean;
	    gpuName: string;
	    gpuMemory: number;
	    gpuMemoryGB: string;
	    meetsMinReq: boolean;
	    recommended: string;
	
	    static createFrom(source: any = {}) {
	        return new SystemInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.os = source["os"];
	        this.arch = source["arch"];
	        this.memory = source["memory"];
	        this.memoryGB = source["memoryGB"];
	        this.diskFree = source["diskFree"];
	        this.diskFreeGB = source["diskFreeGB"];
	        this.hasGPU = source["hasGPU"];
	        this.gpuName = source["gpuName"];
	        this.gpuMemory = source["gpuMemory"];
	        this.gpuMemoryGB = source["gpuMemoryGB"];
	        this.meetsMinReq = source["meetsMinReq"];
	        this.recommended = source["recommended"];
	    }
	}
	export class UninstallInfo {
	    appSize: number;
	    ollamaSize: number;
	    modelsSize: number;
	    chatboxSize: number;
	    totalSize: number;
	    components: string[];
	
	    static createFrom(source: any = {}) {
	        return new UninstallInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.appSize = source["appSize"];
	        this.ollamaSize = source["ollamaSize"];
	        this.modelsSize = source["modelsSize"];
	        this.chatboxSize = source["chatboxSize"];
	        this.totalSize = source["totalSize"];
	        this.components = source["components"];
	    }
	}

}

