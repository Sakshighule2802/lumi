package com.lumi.app.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI lumiOpenApi() {
        return new OpenAPI()
            .info(new Info()
                .title("LUMI REST API")
                .version("v1")
                .description("Personal finance and personal growth API for Lumi."));
    }
}
