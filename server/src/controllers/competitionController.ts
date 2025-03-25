import { ZkLoginService } from "services/zkLoginService";

export class CompetitionController {
    private zkLoginService: ZkLoginService;
    
    constructor (zkLoginService: ZkLoginService) {
        this.zkLoginService = zkLoginService;
    }
}