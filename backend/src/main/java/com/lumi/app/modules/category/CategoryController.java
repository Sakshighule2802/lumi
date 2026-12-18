package com.lumi.app.modules.category;

import com.lumi.app.modules.category.dto.CategoryDto;
import com.lumi.app.security.CurrentUserProvider;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
public class CategoryController {
    private final CategoryRepository categoryRepo;
    private final CurrentUserProvider currentUser;

    public CategoryController(CategoryRepository categoryRepo, CurrentUserProvider currentUser) {
        this.categoryRepo = categoryRepo;
        this.currentUser = currentUser;
    }

    @GetMapping
    public ResponseEntity<List<CategoryDto>> listCategories() {
        var list = categoryRepo.findVisibleForUser(currentUser.getCurrentUserId())
            .stream().map(CategoryDto::from).toList();
        return ResponseEntity.ok(list);
    }
}